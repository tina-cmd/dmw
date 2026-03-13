const { ipcMain } = require('electron');
const db = require('../database/db');

// Auto-migrate: add sprs_data column if database was created before this field existed
(async () => {
  try {
    await db.query(`ALTER TABLE sprs_reports ADD COLUMN IF NOT EXISTS sprs_data JSONB DEFAULT '{}'`);
  } catch (e) { /* column already exists or table not ready yet */ }
})();

// Get full year SPRS data (all 12 months) for the yearly template view
ipcMain.handle('report:getSPRSYear', async (event, { year }) => {
  try {
    const [curResult, prevResult] = await Promise.all([
      db.query(`SELECT report_month, sprs_data,
                  legal_assistance_male, legal_assistance_female,
                  adr_referrals_male, adr_referrals_female,
                  rv_complaints_male, rv_complaints_female,
                  ir_complaints_male, ir_complaints_female,
                  tip_cases_male, tip_cases_female,
                  dae_male, dae_female, daw_male, daw_female,
                  settled_cases, total_settlement_amount
                FROM sprs_reports WHERE report_year = $1 ORDER BY report_month`, [year]),
      db.query(`SELECT report_month, sprs_data,
                  legal_assistance_male, legal_assistance_female,
                  adr_referrals_male, adr_referrals_female,
                  rv_complaints_male, rv_complaints_female,
                  ir_complaints_male, ir_complaints_female,
                  tip_cases_male, tip_cases_female,
                  dae_male, dae_female, daw_male, daw_female,
                  settled_cases, total_settlement_amount
                FROM sprs_reports WHERE report_year = $1 ORDER BY report_month`, [year - 1])
    ]);

    // If a record has no sprs_data yet, build it from the legacy columns
    const hydrate = (rec) => {
      const d = rec.sprs_data && Object.keys(rec.sprs_data).length > 0 ? rec.sprs_data : {};
      if (!Object.keys(d).length) {
        rec.sprs_data = {
          la_m: rec.legal_assistance_male || 0,
          la_f: rec.legal_assistance_female || 0,
          la_adr_m: rec.adr_referrals_male || 0,
          la_adr_f: rec.adr_referrals_female || 0,
          rv_m: rec.rv_complaints_male || 0,
          rv_f: rec.rv_complaints_female || 0,
          la_ir_m: rec.ir_complaints_male || 0,
          la_ir_f: rec.ir_complaints_female || 0,
          la_tip_m: rec.tip_cases_male || 0,
          la_tip_f: rec.tip_cases_female || 0,
          dae_m: rec.dae_male || 0,
          dae_f: rec.dae_female || 0,
          daw_m: rec.daw_male || 0,
          daw_f: rec.daw_female || 0,
          settle_amt: parseFloat(rec.total_settlement_amount || 0),
        };
      }
      return rec;
    };

    return {
      success: true,
      data: curResult.rows.map(hydrate),
      prevYear: prevResult.rows.map(hydrate)
    };
  } catch (error) {
    console.error('Error getting SPRS year:', error);
    return { success: false, error: error.message };
  }
});

// Save all 12 months of a year at once from the yearly SPRS template
ipcMain.handle('report:saveSPRSYear', async (event, { year, months, created_by }) => {
  try {
    for (const { month, sprsData } of months) {
      // Extract legacy columns from the rich sprsData for backward compatibility
      const lam  = sprsData.la_m  || 0,  laf  = sprsData.la_f  || 0;
      const adrm = sprsData.la_adr_m || 0, adrf = sprsData.la_adr_f || 0;
      const rvm  = sprsData.rv_m  || 0,  rvf  = sprsData.rv_f  || 0;
      const irm  = sprsData.la_ir_m || 0, irf  = sprsData.la_ir_f || 0;
      const tipm = sprsData.la_tip_m || 0, tipf = sprsData.la_tip_f || 0;
      const daem = sprsData.dae_m || 0, daef = sprsData.dae_f || 0;
      const dawm = sprsData.daw_m || 0, dawf = sprsData.daw_f || 0;
      const settled = (sprsData.set_comp_rv||0) + (sprsData.set_comp_mc||0) + (sprsData.set_comp_tov||0);
      const settlAmt = sprsData.settle_amt || 0;

      await db.query(`
        INSERT INTO sprs_reports (
          report_year, report_month,
          legal_assistance_male, legal_assistance_female,
          adr_referrals_male, adr_referrals_female,
          rv_complaints_male, rv_complaints_female,
          ir_complaints_male, ir_complaints_female,
          tip_cases_male, tip_cases_female,
          dae_male, dae_female, daw_male, daw_female,
          settled_cases, total_settlement_amount,
          created_by, sprs_data
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
        ON CONFLICT (report_year, report_month) DO UPDATE SET
          legal_assistance_male = EXCLUDED.legal_assistance_male,
          legal_assistance_female = EXCLUDED.legal_assistance_female,
          adr_referrals_male = EXCLUDED.adr_referrals_male,
          adr_referrals_female = EXCLUDED.adr_referrals_female,
          rv_complaints_male = EXCLUDED.rv_complaints_male,
          rv_complaints_female = EXCLUDED.rv_complaints_female,
          ir_complaints_male = EXCLUDED.ir_complaints_male,
          ir_complaints_female = EXCLUDED.ir_complaints_female,
          tip_cases_male = EXCLUDED.tip_cases_male,
          tip_cases_female = EXCLUDED.tip_cases_female,
          dae_male = EXCLUDED.dae_male,
          dae_female = EXCLUDED.dae_female,
          daw_male = EXCLUDED.daw_male,
          daw_female = EXCLUDED.daw_female,
          settled_cases = EXCLUDED.settled_cases,
          total_settlement_amount = EXCLUDED.total_settlement_amount,
          sprs_data = EXCLUDED.sprs_data,
          updated_at = CURRENT_TIMESTAMP
      `, [year, month, lam, laf, adrm, adrf, rvm, rvf, irm, irf, tipm, tipf,
          daem, daef, dawm, dawf, settled, settlAmt, created_by, JSON.stringify(sprsData)]);
    }
    return { success: true };
  } catch (error) {
    console.error('Error saving SPRS year:', error);
    return { success: false, error: error.message };
  }
});

// Get SPRS report data
ipcMain.handle('report:getSPRS', async (event, { year, month }) => {
  try {
    const query = `
      SELECT * FROM sprs_reports 
      WHERE report_year = $1 AND report_month = $2
    `;
    const result = await db.query(query, [year, month]);
    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Error getting SPRS report:', error);
    return { success: false, error: error.message };
  }
});

// Save/Update SPRS report
ipcMain.handle('report:saveSPRS', async (event, reportData) => {
  try {
    const query = `
      INSERT INTO sprs_reports (
        report_year, report_month,
        legal_assistance_male, legal_assistance_female,
        adr_referrals_male, adr_referrals_female,
        rv_complaints_male, rv_complaints_female,
        ir_complaints_male, ir_complaints_female,
        tip_cases_male, tip_cases_female,
        dae_male, dae_female, daw_male, daw_female,
        settled_cases, total_settlement_amount,
        remarks, created_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
      )
      ON CONFLICT (report_year, report_month)
      DO UPDATE SET
        legal_assistance_male = EXCLUDED.legal_assistance_male,
        legal_assistance_female = EXCLUDED.legal_assistance_female,
        adr_referrals_male = EXCLUDED.adr_referrals_male,
        adr_referrals_female = EXCLUDED.adr_referrals_female,
        rv_complaints_male = EXCLUDED.rv_complaints_male,
        rv_complaints_female = EXCLUDED.rv_complaints_female,
        ir_complaints_male = EXCLUDED.ir_complaints_male,
        ir_complaints_female = EXCLUDED.ir_complaints_female,
        tip_cases_male = EXCLUDED.tip_cases_male,
        tip_cases_female = EXCLUDED.tip_cases_female,
        dae_male = EXCLUDED.dae_male,
        dae_female = EXCLUDED.dae_female,
        daw_male = EXCLUDED.daw_male,
        daw_female = EXCLUDED.daw_female,
        settled_cases = EXCLUDED.settled_cases,
        total_settlement_amount = EXCLUDED.total_settlement_amount,
        remarks = EXCLUDED.remarks,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    
    const values = [
      reportData.report_year, reportData.report_month,
      reportData.legal_assistance_male, reportData.legal_assistance_female,
      reportData.adr_referrals_male, reportData.adr_referrals_female,
      reportData.rv_complaints_male, reportData.rv_complaints_female,
      reportData.ir_complaints_male, reportData.ir_complaints_female,
      reportData.tip_cases_male, reportData.tip_cases_female,
      reportData.dae_male, reportData.dae_female,
      reportData.daw_male, reportData.daw_female,
      reportData.settled_cases, reportData.total_settlement_amount,
      reportData.remarks, reportData.created_by
    ];
    
    const result = await db.query(query, values);
    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Error saving SPRS report:', error);
    return { success: false, error: error.message };
  }
});

// Get monthly statistics
ipcMain.handle('report:getMonthlyStats', async (event, { year }) => {
  try {
    const query = `SELECT * FROM v_monthly_statistics WHERE year = $1 ORDER BY month`;
    const result = await db.query(query, [year]);
    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Error getting monthly stats:', error);
    return { success: false, error: error.message };
  }
});

// Get dashboard statistics
ipcMain.handle('report:getDashboardStats', async () => {
  try {
    const queries = {
      total: `SELECT COUNT(*) as count FROM entry_cases`,
      thisMonth: `SELECT COUNT(*) as count FROM entry_cases 
                  WHERE EXTRACT(MONTH FROM entry_date) = EXTRACT(MONTH FROM CURRENT_DATE)
                  AND EXTRACT(YEAR FROM entry_date) = EXTRACT(YEAR FROM CURRENT_DATE)`,
      settled: `SELECT COUNT(*) as count FROM entry_cases WHERE disposition = 'SETTLED'`,
      pending: `SELECT COUNT(*) as count FROM entry_cases 
                WHERE disposition IS NULL OR disposition = 'PENDING'`,
      totalSettlement: `SELECT SUM(settlement_amount) as total FROM entry_cases 
                        WHERE disposition = 'SETTLED'`,
      byType: `SELECT post_pre, COUNT(*) as count FROM entry_cases 
               WHERE post_pre IS NOT NULL GROUP BY post_pre`,
      bySex: `SELECT sex, COUNT(*) as count FROM entry_cases 
              WHERE sex IS NOT NULL GROUP BY sex`,
      recentCases: `SELECT id, search_id, first_name, surname, entry_date, action_taken 
                    FROM entry_cases ORDER BY entry_date DESC LIMIT 10`
    };

    const results = {};
    for (const [key, query] of Object.entries(queries)) {
      const result = await db.query(query);
      results[key] = result.rows;
    }

    return { success: true, data: results };
  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    return { success: false, error: error.message };
  }
});

// Get yearly statistics for the Statistics page
ipcMain.handle('report:getStatistics', async (event, { year }) => {
  try {
    const [totalRes, settledRes, avgDaysRes, settlementRes, monthlyRes, provinceRes, natureRes] = await Promise.all([
      db.query(`SELECT COUNT(*) as count FROM entry_cases WHERE EXTRACT(YEAR FROM entry_date) = $1`, [year]),
      db.query(`SELECT COUNT(*) as count FROM entry_cases WHERE EXTRACT(YEAR FROM entry_date) = $1 AND disposition = 'SETTLED'`, [year]),
      db.query(`SELECT AVG(total_days_resolved) as avg_days FROM entry_cases WHERE EXTRACT(YEAR FROM entry_date) = $1 AND total_days_resolved IS NOT NULL`, [year]),
      db.query(`SELECT SUM(settlement_amount) as total FROM entry_cases WHERE EXTRACT(YEAR FROM entry_date) = $1 AND disposition = 'SETTLED'`, [year]),
      db.query(`SELECT EXTRACT(MONTH FROM entry_date)::int as month, COUNT(*) as count FROM entry_cases WHERE EXTRACT(YEAR FROM entry_date) = $1 GROUP BY month ORDER BY month`, [year]),
      db.query(`SELECT province, COUNT(*) as total, SUM(CASE WHEN disposition='SETTLED' THEN 1 ELSE 0 END) as settled, SUM(CASE WHEN disposition IS NULL OR disposition='PENDING' THEN 1 ELSE 0 END) as pending, SUM(COALESCE(settlement_amount,0)) as settlement_amount FROM entry_cases WHERE EXTRACT(YEAR FROM entry_date) = $1 GROUP BY province ORDER BY total DESC`, [year]),
      db.query(`SELECT is_administrative, is_criminal, is_welfare, is_money_claims FROM entry_cases WHERE EXTRACT(YEAR FROM entry_date) = $1`, [year])
    ]);

    const totalCases = parseInt(totalRes.rows[0]?.count || 0);
    const settledCases = parseInt(settledRes.rows[0]?.count || 0);
    const settlementRate = totalCases > 0 ? (settledCases / totalCases) * 100 : 0;

    // Tally nature counts
    const byNature = { Administrative: 0, Criminal: 0, Welfare: 0, 'Money Claims': 0, Other: 0 };
    natureRes.rows.forEach(r => {
      if (r.is_administrative) byNature['Administrative']++;
      if (r.is_criminal) byNature['Criminal']++;
      if (r.is_welfare) byNature['Welfare']++;
      if (r.is_money_claims) byNature['Money Claims']++;
      if (!r.is_administrative && !r.is_criminal && !r.is_welfare && !r.is_money_claims) byNature['Other']++;
    });
    // Remove zero-count entries
    Object.keys(byNature).forEach(k => { if (byNature[k] === 0) delete byNature[k]; });

    return {
      success: true,
      data: {
        total_cases: totalCases,
        settled_cases: settledCases,
        settlement_rate: settlementRate,
        avg_days: parseFloat(avgDaysRes.rows[0]?.avg_days || 0),
        total_settlement: parseFloat(settlementRes.rows[0]?.total || 0),
        monthly: monthlyRes.rows,
        by_province: provinceRes.rows,
        by_nature: byNature
      }
    };
  } catch (error) {
    console.error('Error getting statistics:', error);
    return { success: false, error: error.message };
  }
});

// Export data to CSV
ipcMain.handle('report:exportCSV', async (event, { query, filename }) => {
  try {
    const result = await db.query(query);
    
    if (result.rows.length === 0) {
      return { success: false, error: 'No data to export' };
    }

    // Convert to CSV
    const headers = Object.keys(result.rows[0]).join(',');
    const rows = result.rows.map(row => 
      Object.values(row).map(val => 
        typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val
      ).join(',')
    );
    
    const csv = [headers, ...rows].join('\n');
    
    return { success: true, data: csv, filename };
  } catch (error) {
    console.error('Error exporting CSV:', error);
    return { success: false, error: error.message };
  }
});

console.log('✓ Report IPC handlers registered');
