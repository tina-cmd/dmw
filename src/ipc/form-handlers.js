const { ipcMain } = require('electron');
const FormModel = require('../models/FormModel');

// ==================== LAD Forms ====================
ipcMain.handle('form:createLAD', async (event, formData) => {
  try {
    const form = await FormModel.createLAD(formData);
    return { success: true, data: form };
  } catch (error) {
    console.error('Error creating LAD form:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('form:getLAD', async (event, caseId) => {
  try {
    const form = await FormModel.getLADByCaseId(caseId);
    return { success: true, data: form };
  } catch (error) {
    console.error('Error getting LAD form:', error);
    return { success: false, error: error.message };
  }
});

// ==================== Complaint Forms ====================
ipcMain.handle('form:createComplaint', async (event, formData) => {
  try {
    const form = await FormModel.createComplaint(formData);
    return { success: true, data: form };
  } catch (error) {
    console.error('Error creating complaint form:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('form:getComplaint', async (event, caseId) => {
  try {
    const form = await FormModel.getComplaintByCaseId(caseId);
    return { success: true, data: form };
  } catch (error) {
    console.error('Error getting complaint form:', error);
    return { success: false, error: error.message };
  }
});

// ==================== SENA Forms ====================
ipcMain.handle('form:createSENA', async (event, formData) => {
  try {
    const form = await FormModel.createSENA(formData);
    return { success: true, data: form };
  } catch (error) {
    console.error('Error creating SENA form:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('form:getSENA', async (event, caseId) => {
  try {
    const form = await FormModel.getSENAByCaseId(caseId);
    return { success: true, data: form };
  } catch (error) {
    console.error('Error getting SENA form:', error);
    return { success: false, error: error.message };
  }
});

// ==================== Mediation Forms ====================
ipcMain.handle('form:createMediation', async (event, formData) => {
  try {
    const form = await FormModel.createMediation(formData);
    return { success: true, data: form };
  } catch (error) {
    console.error('Error creating mediation form:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('form:getMediation', async (event, caseId) => {
  try {
    const form = await FormModel.getMediationByCaseId(caseId);
    return { success: true, data: form };
  } catch (error) {
    console.error('Error getting mediation form:', error);
    return { success: false, error: error.message };
  }
});

console.log('✓ Form IPC handlers registered');
