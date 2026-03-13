const { ipcMain } = require('electron');
const CaseModel = require('../models/CaseModel');

// Create new case
ipcMain.handle('case:create', async (event, caseData) => {
  try {
    const newCase = await CaseModel.create(caseData);
    return { success: true, data: newCase };
  } catch (error) {
    console.error('Error creating case:', error);
    return { success: false, error: error.message };
  }
});

// Get all cases with filters
ipcMain.handle('case:getAll', async (event, { limit, offset, filters } = {}) => {
  try {
    const result = await CaseModel.getAll(limit, offset, filters);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error getting cases:', error);
    return { success: false, error: error.message };
  }
});

// Get case by ID
ipcMain.handle('case:getById', async (event, id) => {
  try {
    const caseData = await CaseModel.getById(id);
    return { success: true, data: caseData };
  } catch (error) {
    console.error('Error getting case:', error);
    return { success: false, error: error.message };
  }
});

// Get case by search ID
ipcMain.handle('case:getBySearchId', async (event, searchId) => {
  try {
    const caseData = await CaseModel.getBySearchId(searchId);
    return { success: true, data: caseData };
  } catch (error) {
    console.error('Error getting case:', error);
    return { success: false, error: error.message };
  }
});

// Update case
ipcMain.handle('case:update', async (event, { id, caseData }) => {
  try {
    const updatedCase = await CaseModel.update(id, caseData);
    return { success: true, data: updatedCase };
  } catch (error) {
    console.error('Error updating case:', error);
    return { success: false, error: error.message };
  }
});

// Delete case
ipcMain.handle('case:delete', async (event, id) => {
  try {
    await CaseModel.delete(id);
    return { success: true };
  } catch (error) {
    console.error('Error deleting case:', error);
    return { success: false, error: error.message };
  }
});

// Generate search ID
ipcMain.handle('case:generateSearchId', async () => {
  try {
    const searchId = await CaseModel.generateSearchId();
    return { success: true, data: searchId };
  } catch (error) {
    console.error('Error generating search ID:', error);
    return { success: false, error: error.message };
  }
});

// Get case summary
ipcMain.handle('case:getSummary', async (event, limit) => {
  try {
    const summary = await CaseModel.getSummary(limit);
    return { success: true, data: summary };
  } catch (error) {
    console.error('Error getting case summary:', error);
    return { success: false, error: error.message };
  }
});

// Get pending intake cases (frontline-submitted, action_taken is null — awaiting admin/conciliator)
ipcMain.handle('case:getPendingIntake', async () => {
  try {
    const result = await require('../database/db').query(
      `SELECT id, first_name, middle_name, surname, entry_date, created_by, created_at
       FROM entry_cases
       WHERE (action_taken IS NULL OR action_taken = '')
       ORDER BY created_at DESC
       LIMIT 50`
    );
    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Error getting pending intake cases:', error);
    return { success: false, error: error.message };
  }
});

// Bulk import cases from parsed Excel rows
ipcMain.handle('case:bulkImport', async (event, rows) => {
  const results = { success: 0, failed: 0, errors: [] };
  for (let i = 0; i < rows.length; i++) {
    try {
      const r = rows[i];

      // Normalise boolean fields
      const bool = (v) => {
        if (v === null || v === undefined || v === '') return false;
        return String(v).trim().toUpperCase() === 'YES' || v === true || v === 1;
      };

      // Normalise date (Excel serial number or string)
      const dateVal = (v) => {
        if (!v) return null;
        if (typeof v === 'number') {
          // Excel serial date
          const d = new Date(Math.round((v - 25569) * 86400 * 1000));
          return d.toISOString().split('T')[0];
        }
        const s = String(v).trim();
        if (!s) return null;
        return s;
      };

      const caseData = {
        search_id: r.SEARCH_ID || r.search_id || null,
        sead_no: r.SEAD_NO || r.sead_no || null,
        entry_date: dateVal(r.ENTRY_DATE || r.entry_date) || new Date().toISOString().split('T')[0],
        time_in: r.TIME_IN || r.time_in || null,
        time_out: r.TIME_OUT || r.time_out || null,
        first_name: String(r.FIRST_NAME || r.first_name || '').trim(),
        middle_name: r.MIDDLE_NAME || r.middle_name || null,
        surname: String(r.SURNAME || r.surname || r.LAST_NAME || r.last_name || '').trim(),
        age: r.AGE || r.age || null,
        sex: r.SEX || r.sex || null,
        sector: r.SECTOR || r.sector || null,
        province: r.PROVINCE || r.province || null,
        municipality: r.MUNICIPALITY || r.municipality || null,
        barangay: r.BARANGAY || r.barangay || null,
        contact_number: r.CONTACT_NUMBER || r.contact_number || null,
        email: r.EMAIL || r.email || null,
        action_taken: r.ACTION_TAKEN || r.action_taken || null,
        lb_sb: r.LB_SB || r.lb_sb || null,
        post_pre: r.POST_PRE || r.post_pre || null,
        is_administrative: bool(r.IS_ADMINISTRATIVE || r.is_administrative),
        is_criminal: bool(r.IS_CRIMINAL || r.is_criminal),
        is_welfare: bool(r.IS_WELFARE || r.is_welfare),
        is_money_claims: bool(r.IS_MONEY_CLAIMS || r.is_money_claims),
        claims_issue: r.CLAIMS_ISSUE || r.claims_issue || null,
        interviewer: r.INTERVIEWER || r.interviewer || null,
        position: r.POSITION || r.position || null,
        jobsite: r.JOBSITE || r.jobsite || null,
        philippine_recruitment_agency: r.AGENCY || r.philippine_recruitment_agency || null,
        date_referred_adr: dateVal(r.DATE_REFERRED_ADR || r.date_referred_adr),
        time_referred_adr: r.TIME_REFERRED_ADR || r.time_referred_adr || null,
        date_noc_sent: dateVal(r.DATE_NOC_SENT || r.date_noc_sent),
        time_noc_sent: r.TIME_NOC_SENT || r.time_noc_sent || null,
        first_conference_date: dateVal(r.CONF1_DATE || r.first_conference_date),
        first_conference_time: r.CONF1_TIME || r.first_conference_time || null,
        first_conference_remarks: r.CONF1_REMARKS || r.first_conference_remarks || null,
        second_conference_date: dateVal(r.CONF2_DATE || r.second_conference_date),
        second_conference_time: r.CONF2_TIME || r.second_conference_time || null,
        second_conference_remarks: r.CONF2_REMARKS || r.second_conference_remarks || null,
        third_conference_date: dateVal(r.CONF3_DATE || r.third_conference_date),
        third_conference_time: r.CONF3_TIME || r.third_conference_time || null,
        third_conference_remarks: r.CONF3_REMARKS || r.third_conference_remarks || null,
        disposition: r.DISPOSITION || r.disposition || null,
        conciliator: r.CONCILIATOR || r.conciliator || null,
        settlement_amount: r.SETTLEMENT_AMOUNT || r.settlement_amount || null,
        date_settled: dateVal(r.DATE_SETTLED || r.date_settled),
        total_days_resolved: r.TOTAL_DAYS_RESOLVED || r.total_days_resolved || null,
        tpct: r.TPCT || r.tpct || null,
        created_by: 'Excel Import'
      };

      if (!caseData.first_name || !caseData.surname) {
        results.failed++;
        results.errors.push(`Row ${i + 2}: Missing FIRST_NAME or SURNAME`);
        continue;
      }

      await CaseModel.create(caseData);
      results.success++;
    } catch (err) {
      results.failed++;
      results.errors.push(`Row ${i + 2}: ${err.message}`);
    }
  }
  return results;
});

console.log('✓ Case IPC handlers registered');
