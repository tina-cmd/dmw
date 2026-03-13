const { ipcMain, app, shell } = require('electron');
const db = require('../database/db');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Persistent storage directory for uploaded files
const FILES_DIR = path.join(app.getPath('userData'), 'office_files');
if (!fs.existsSync(FILES_DIR)) {
  fs.mkdirSync(FILES_DIR, { recursive: true });
}

// Auto-create tables
(async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS office_files (
        id SERIAL PRIMARY KEY,
        direction VARCHAR(10) NOT NULL CHECK (direction IN ('incoming', 'outgoing')),
        file_type VARCHAR(50),
        file_type_other VARCHAR(200),
        original_name VARCHAR(300) NOT NULL,
        stored_name VARCHAR(300) NOT NULL,
        file_size BIGINT,
        mime_type VARCHAR(100),
        subject VARCHAR(300),
        description TEXT,
        from_entity VARCHAR(200),
        date_document DATE,
        uploaded_by VARCHAR(100),
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS office_file_history (
        id SERIAL PRIMARY KEY,
        file_id INTEGER REFERENCES office_files(id) ON DELETE CASCADE,
        action VARCHAR(50),
        performed_by VARCHAR(100),
        performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        notes TEXT
      )
    `);
  } catch (e) {
    console.error('Error creating office_files tables:', e.message);
  }
})();

// Upload a file — renderer passes file path (Electron File.path) + metadata
ipcMain.handle('file:upload', async (event, { srcPath, originalName, mimeType, fileSize, direction, fileType, fileTypeOther, subject, description, fromEntity, dateDocument, uploadedBy }) => {
  try {
    const ext = path.extname(originalName) || '';
    const storedName = crypto.randomUUID() + ext;
    const destPath = path.join(FILES_DIR, storedName);

    // Copy file to storage directory (async — non-blocking for large files)
    await fs.promises.copyFile(srcPath, destPath);

    // Store metadata in DB
    const result = await db.query(`
      INSERT INTO office_files
        (direction, file_type, file_type_other, original_name, stored_name, file_size, mime_type, subject, description, from_entity, date_document, uploaded_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `, [
      direction,
      fileType || null,
      fileTypeOther || null,
      originalName,
      storedName,
      fileSize || null,
      mimeType || null,
      subject || null,
      description || null,
      fromEntity || null,
      dateDocument || null,
      uploadedBy || null
    ]);

    const fileId = result.rows[0].id;

    // Log history
    await db.query(`
      INSERT INTO office_file_history (file_id, action, performed_by, notes)
      VALUES ($1, 'uploaded', $2, $3)
    `, [fileId, uploadedBy || null, `File "${originalName}" uploaded`]);

    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Error uploading file:', error);
    return { success: false, error: error.message };
  }
});

// Get all files (with last action info)
ipcMain.handle('file:getAll', async (event, { direction } = {}) => {
  try {
    let query = `
      SELECT f.*,
        h.action     AS last_action,
        h.performed_by AS last_action_by,
        h.performed_at AS last_action_at
      FROM office_files f
      LEFT JOIN LATERAL (
        SELECT action, performed_by, performed_at
        FROM office_file_history
        WHERE file_id = f.id
        ORDER BY performed_at DESC
        LIMIT 1
      ) h ON true
    `;
    const values = [];
    if (direction) {
      query += ` WHERE f.direction = $1`;
      values.push(direction);
    }
    query += ` ORDER BY f.uploaded_at DESC`;
    const result = await db.query(query, values);
    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Error getting files:', error);
    return { success: false, error: error.message };
  }
});

// Get a single file by ID (with full history)
ipcMain.handle('file:getById', async (event, { id }) => {
  try {
    const fileResult = await db.query('SELECT * FROM office_files WHERE id = $1', [id]);
    if (fileResult.rows.length === 0) return { success: false, error: 'File not found' };

    const histResult = await db.query(
      'SELECT * FROM office_file_history WHERE file_id = $1 ORDER BY performed_at DESC',
      [id]
    );

    return { success: true, data: { ...fileResult.rows[0], history: histResult.rows } };
  } catch (error) {
    console.error('Error getting file by id:', error);
    return { success: false, error: error.message };
  }
});

// Update file metadata (also handles rename via optional originalName)
ipcMain.handle('file:update', async (event, { id, originalName, fileType, fileTypeOther, subject, description, fromEntity, dateDocument, updatedBy }) => {
  try {
    if (originalName) {
      await db.query(`
        UPDATE office_files SET
          original_name = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
      `, [originalName, id]);
      await db.query(`
        INSERT INTO office_file_history (file_id, action, performed_by, notes)
        VALUES ($1, 'edited', $2, $3)
      `, [id, updatedBy || null, `Renamed to "${originalName}"`]);
      return { success: true };
    }

    await db.query(`
      UPDATE office_files SET
        file_type = $1, file_type_other = $2, subject = $3,
        description = $4, from_entity = $5, date_document = $6,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
    `, [fileType || null, fileTypeOther || null, subject || null, description || null, fromEntity || null, dateDocument || null, id]);

    await db.query(`
      INSERT INTO office_file_history (file_id, action, performed_by, notes)
      VALUES ($1, 'edited', $2, 'Metadata updated')
    `, [id, updatedBy || null]);

    return { success: true };
  } catch (error) {
    console.error('Error updating file:', error);
    return { success: false, error: error.message };
  }
});

// Delete a file (disk + DB)
ipcMain.handle('file:delete', async (event, { id, deletedBy }) => {
  try {
    const fileResult = await db.query('SELECT stored_name, original_name FROM office_files WHERE id = $1', [id]);
    if (fileResult.rows.length === 0) return { success: false, error: 'File not found' };

    const { stored_name, original_name } = fileResult.rows[0];
    const filePath = path.join(FILES_DIR, stored_name);

    // Delete from DB (history cascades)
    await db.query('DELETE FROM office_files WHERE id = $1', [id]);

    // Delete from disk
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    return { success: true };
  } catch (error) {
    console.error('Error deleting file:', error);
    return { success: false, error: error.message };
  }
});

// Get file path for preview (and log view in history)
ipcMain.handle('file:getPath', async (event, { id, viewedBy }) => {
  try {
    const fileResult = await db.query('SELECT * FROM office_files WHERE id = $1', [id]);
    if (fileResult.rows.length === 0) return { success: false, error: 'File not found' };

    const file = fileResult.rows[0];
    const filePath = path.join(FILES_DIR, file.stored_name);

    if (!fs.existsSync(filePath)) return { success: false, error: 'File not found on disk' };

    // Log view in history
    await db.query(`
      INSERT INTO office_file_history (file_id, action, performed_by, notes)
      VALUES ($1, 'viewed', $2, $3)
    `, [id, viewedBy || null, `File "${file.original_name}" viewed`]);

    return { success: true, data: { filePath, mimeType: file.mime_type, originalName: file.original_name } };
  } catch (error) {
    console.error('Error getting file path:', error);
    return { success: false, error: error.message };
  }
});

// Open file with the default OS application
ipcMain.handle('file:openNative', async (event, { id, openedBy }) => {
  try {
    const fileResult = await db.query('SELECT * FROM office_files WHERE id = $1', [id]);
    if (fileResult.rows.length === 0) return { success: false, error: 'File not found' };

    const file = fileResult.rows[0];
    const filePath = path.join(FILES_DIR, file.stored_name);

    if (!fs.existsSync(filePath)) return { success: false, error: 'File not found on disk' };

    await shell.openPath(filePath);

    await db.query(`
      INSERT INTO office_file_history (file_id, action, performed_by, notes)
      VALUES ($1, 'opened', $2, $3)
    `, [id, openedBy || null, `Opened with default app`]);

    return { success: true };
  } catch (error) {
    console.error('Error opening file natively:', error);
    return { success: false, error: error.message };
  }
});

// Save a copy to a user-chosen location (download)
ipcMain.handle('file:download', async (event, { id, downloadedBy }) => {
  try {
    const { dialog } = require('electron');
    const fileResult = await db.query('SELECT * FROM office_files WHERE id = $1', [id]);
    if (fileResult.rows.length === 0) return { success: false, error: 'File not found' };

    const file = fileResult.rows[0];
    const srcPath = path.join(FILES_DIR, file.stored_name);

    if (!fs.existsSync(srcPath)) return { success: false, error: 'File not found on disk' };

    const { filePath, canceled } = await dialog.showSaveDialog({
      title: 'Save File',
      defaultPath: file.original_name
    });

    if (canceled || !filePath) return { success: false, error: 'Cancelled' };

    await fs.promises.copyFile(srcPath, filePath);

    await db.query(`
      INSERT INTO office_file_history (file_id, action, performed_by, notes)
      VALUES ($1, 'downloaded', $2, $3)
    `, [id, downloadedBy || null, `Saved to ${path.basename(filePath)}`]);

    return { success: true, filePath };
  } catch (error) {
    console.error('Error downloading file:', error);
    return { success: false, error: error.message };
  }
});

// File statistics for the statistics page
ipcMain.handle('file:getStats', async (event, { year, month } = {}) => {
  try {
    const y = year || new Date().getFullYear();

    // All-time totals
    const allTime = await db.query(`
      SELECT direction, COUNT(*)::int AS count FROM office_files GROUP BY direction
    `);

    // Year totals
    const yearTotals = await db.query(`
      SELECT direction, COUNT(*)::int AS count
      FROM office_files
      WHERE EXTRACT(YEAR FROM uploaded_at) = $1
      GROUP BY direction
    `, [y]);

    // Monthly breakdown for the selected year
    const monthly = await db.query(`
      SELECT EXTRACT(MONTH FROM uploaded_at)::int AS month,
             direction, COUNT(*)::int AS count
      FROM office_files
      WHERE EXTRACT(YEAR FROM uploaded_at) = $1
      GROUP BY month, direction
      ORDER BY month
    `, [y]);

    // Daily breakdown for the selected year+month (if month provided)
    let daily = [];
    if (month) {
      const dailyRes = await db.query(`
        SELECT DATE(uploaded_at) AS day,
               direction, COUNT(*)::int AS count
        FROM office_files
        WHERE EXTRACT(YEAR FROM uploaded_at) = $1
          AND EXTRACT(MONTH FROM uploaded_at) = $2
        GROUP BY day, direction
        ORDER BY day
      `, [y, month]);
      daily = dailyRes.rows;
    }

    return { success: true, data: { allTime: allTime.rows, yearTotals: yearTotals.rows, monthly: monthly.rows, daily } };
  } catch (error) {
    console.error('Error getting file stats:', error);
    return { success: false, error: error.message };
  }
});
