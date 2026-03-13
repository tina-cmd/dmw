const { ipcMain } = require('electron');
const db = require('../database/db');

// Auto-create events table if it doesn't exist
(async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS calendar_events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        event_date DATE NOT NULL,
        end_date DATE,
        start_time TIME,
        end_time TIME,
        event_type VARCHAR(50) DEFAULT 'event',
        color VARCHAR(20) DEFAULT '#1a3a6b',
        is_all_day BOOLEAN DEFAULT TRUE,
        created_by VARCHAR(100),
        updated_by VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (e) {
    console.error('Error creating calendar_events table:', e.message);
  }
})();

// Get events for a range (by year, or year+month) — includes multi-day events spanning into the period
ipcMain.handle('event:getByRange', async (event, { year, month }) => {
  try {
    let query, values;
    if (month !== undefined && month !== null) {
      // First day and last day of the requested month
      query = `SELECT * FROM calendar_events
               WHERE event_date <= (DATE_TRUNC('month', MAKE_DATE($1, $2, 1)) + INTERVAL '1 month - 1 day')
                 AND COALESCE(end_date, event_date) >= DATE_TRUNC('month', MAKE_DATE($1, $2, 1))
               ORDER BY event_date, start_time`;
      values = [year, month];
    } else {
      query = `SELECT * FROM calendar_events
               WHERE EXTRACT(YEAR FROM event_date) = $1
                  OR EXTRACT(YEAR FROM COALESCE(end_date, event_date)) = $1
               ORDER BY event_date, start_time`;
      values = [year];
    }
    const result = await db.query(query, values);
    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Error getting events:', error);
    return { success: false, error: error.message };
  }
});

// Get events for a specific day (includes multi-day events spanning the date)
ipcMain.handle('event:getByDay', async (event, { date }) => {
  try {
    const result = await db.query(
      `SELECT * FROM calendar_events
       WHERE event_date <= $1
         AND (end_date >= $1 OR (end_date IS NULL AND event_date = $1))
       ORDER BY is_all_day DESC, start_time`,
      [date]
    );
    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Error getting day events:', error);
    return { success: false, error: error.message };
  }
});

// Create event
ipcMain.handle('event:create', async (event, data) => {
  try {
    const result = await db.query(
      `INSERT INTO calendar_events
         (title, description, event_date, end_date, start_time, end_time, event_type, color, is_all_day, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        data.title, data.description || null,
        data.event_date, data.end_date || data.event_date,
        data.start_time || null, data.end_time || null,
        data.event_type || 'event', data.color || '#1a3a6b',
        data.is_all_day !== false, data.created_by
      ]
    );
    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Error creating event:', error);
    return { success: false, error: error.message };
  }
});

// Update event
ipcMain.handle('event:update', async (event, { id, data }) => {
  try {
    const result = await db.query(
      `UPDATE calendar_events SET
         title=$1, description=$2, event_date=$3, end_date=$4,
         start_time=$5, end_time=$6, event_type=$7, color=$8,
         is_all_day=$9, updated_by=$10, updated_at=CURRENT_TIMESTAMP
       WHERE id=$11 RETURNING *`,
      [
        data.title, data.description || null,
        data.event_date, data.end_date || data.event_date,
        data.start_time || null, data.end_time || null,
        data.event_type || 'event', data.color || '#1a3a6b',
        data.is_all_day !== false, data.updated_by, id
      ]
    );
    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Error updating event:', error);
    return { success: false, error: error.message };
  }
});

// Delete event
ipcMain.handle('event:delete', async (event, id) => {
  try {
    await db.query('DELETE FROM calendar_events WHERE id=$1', [id]);
    return { success: true };
  } catch (error) {
    console.error('Error deleting event:', error);
    return { success: false, error: error.message };
  }
});
