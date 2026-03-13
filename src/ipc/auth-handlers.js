const { ipcMain } = require('electron');
const db = require('../database/db');
const crypto = require('crypto');

// Simple password hashing (in production, use bcrypt)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Login
ipcMain.handle('auth:login', async (event, { username, password }) => {
  try {
    const hashedPassword = hashPassword(password);
    
    const query = `
      SELECT id, username, full_name, email, role, is_active 
      FROM users 
      WHERE username = $1 AND password_hash = $2 AND is_active = true
    `;
    
    const result = await db.query(query, [username, hashedPassword]);
    
    if (result.rows.length === 0) {
      return { success: false, error: 'Invalid username or password' };
    }
    
    const user = result.rows[0];
    
    // Update last login
    await db.query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );
    
    // Log audit
    await db.query(
      'INSERT INTO audit_logs (user_id, action, table_name) VALUES ($1, $2, $3)',
      [user.id, 'LOGIN', 'users']
    );
    
    return { success: true, data: user };
  } catch (error) {
    console.error('Error during login:', error);
    return { success: false, error: error.message };
  }
});

// Create user
ipcMain.handle('auth:createUser', async (event, userData) => {
  try {
    const hashedPassword = hashPassword(userData.password);
    
    const query = `
      INSERT INTO users (username, password_hash, full_name, email, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, username, full_name, email, role
    `;
    
    const values = [
      userData.username,
      hashedPassword,
      userData.full_name,
      userData.email,
      userData.role
    ];
    
    const result = await db.query(query, values);
    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Error creating user:', error);
    
    if (error.code === '23505') { // Unique violation
      return { success: false, error: 'Username already exists' };
    }
    
    return { success: false, error: error.message };
  }
});

// Change password
ipcMain.handle('auth:changePassword', async (event, { userId, oldPassword, newPassword }) => {
  try {
    const oldHash = hashPassword(oldPassword);
    const newHash = hashPassword(newPassword);
    
    // Verify old password
    const checkQuery = 'SELECT id FROM users WHERE id = $1 AND password_hash = $2';
    const checkResult = await db.query(checkQuery, [userId, oldHash]);
    
    if (checkResult.rows.length === 0) {
      return { success: false, error: 'Current password is incorrect' };
    }
    
    // Update password
    const updateQuery = 'UPDATE users SET password_hash = $1 WHERE id = $2';
    await db.query(updateQuery, [newHash, userId]);
    
    // Log audit
    await db.query(
      'INSERT INTO audit_logs (user_id, action, table_name) VALUES ($1, $2, $3)',
      [userId, 'PASSWORD_CHANGE', 'users']
    );
    
    return { success: true };
  } catch (error) {
    console.error('Error changing password:', error);
    return { success: false, error: error.message };
  }
});

// Get all users (admin only)
ipcMain.handle('auth:getAllUsers', async () => {
  try {
    const query = `
      SELECT id, username, full_name, email, role, is_active, last_login, created_at
      FROM users
      ORDER BY created_at DESC
    `;
    const result = await db.query(query);
    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Error getting users:', error);
    return { success: false, error: error.message };
  }
});

// Update user (admin only)
ipcMain.handle('auth:updateUser', async (event, { id, username, full_name, email, role, is_active }) => {
  try {
    const query = `
      UPDATE users SET username=$1, full_name=$2, email=$3, role=$4, is_active=$5, updated_at=CURRENT_TIMESTAMP
      WHERE id=$6
      RETURNING id, username, full_name, email, role, is_active
    `;
    const result = await db.query(query, [username, full_name, email, role, is_active, id]);
    if (result.rows.length === 0) return { success: false, error: 'User not found' };
    return { success: true, data: result.rows[0] };
  } catch (error) {
    if (error.code === '23505') return { success: false, error: 'Username already exists' };
    return { success: false, error: error.message };
  }
});

// Delete (deactivate) user — admin only; never hard-delete self
ipcMain.handle('auth:deleteUser', async (event, { id }) => {
  try {
    const result = await db.query(
      'UPDATE users SET is_active=FALSE, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING id',
      [id]
    );
    if (result.rows.length === 0) return { success: false, error: 'User not found' };
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Admin reset another user's password
ipcMain.handle('auth:resetPassword', async (event, { id, newPassword }) => {
  try {
    const newHash = hashPassword(newPassword);
    await db.query(
      'UPDATE users SET password_hash=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2',
      [newHash, id]
    );
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Update own profile (any role)
ipcMain.handle('auth:updateProfile', async (event, { id, full_name, email }) => {
  try {
    const result = await db.query(
      'UPDATE users SET full_name=$1, email=$2, updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING id, username, full_name, email, role',
      [full_name, email, id]
    );
    if (result.rows.length === 0) return { success: false, error: 'User not found' };
    return { success: true, data: result.rows[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Get single user by id
ipcMain.handle('auth:getUser', async (event, { id }) => {
  try {
    const result = await db.query(
      'SELECT id, username, full_name, email, role, is_active, last_login, created_at FROM users WHERE id=$1',
      [id]
    );
    if (result.rows.length === 0) return { success: false, error: 'User not found' };
    return { success: true, data: result.rows[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

console.log('✓ Auth IPC handlers registered');
