/**
 * Direct import script for MWPTD.xlsx → PostgreSQL
 * Run with: node src/database/import-excel.js
 */

const XLSX = require('xlsx');
const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'MWPTD_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'olloper',
});

// Convert Excel serial date to YYYY-MM-DD string
function excelDate(v) {
  if (!v || v === '' || v === '-' || v === 'N/A') return null;
  if (typeof v === 'number') {
    const d = new Date(Math.round((v - 25569) * 86400 * 1000));
    return d.toISOString().split('T')[0];
  }
  const s = String(v).trim();
  if (!s || /^[-–—\s]+$/.test(s) || s.toUpperCase() === 'N/A') return null;  // Must look like a date string (contains digits) otherwise discard text
  if (!/\d/.test(s)) return null;  return s;
}

// Convert Excel time fraction to HH:MM:SS string
function excelTime(v) {
  if (!v || v === '' || v === '-' || v === 'N/A') return null;
  if (typeof v === 'number') {
    const totalSecs = Math.round(v * 86400);
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  const s = String(v).trim();
  if (!s || /^[-–—\s]+$/.test(s) || s.toUpperCase() === 'N/A') return null;
  // If it looks like a time string (e.g. "2:00 PM") keep it, otherwise discard non-time text
  if (/^\d{1,2}:\d{2}/.test(s) || /^\d{1,2}:\d{2}\s*(AM|PM)/i.test(s)) return s;
  // Numeric string that is actually a decimal fraction
  const n = parseFloat(s);
  if (!isNaN(n) && n > 0 && n < 1) {
    const totalSecs = Math.round(n * 86400);
    const h = Math.floor(totalSecs / 3600);
    const mm = Math.floor((totalSecs % 3600) / 60);
    const sec = totalSecs % 60;
    return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  }
  // Text like "ONLINE SUBMISSION" — discard
  return null;
}

function str(v) {
  if (v === null || v === undefined || v === '' || v === '-') return null;
  return String(v).trim() || null;
}

function num(v) {
  if (v === null || v === undefined || v === '' || v === '-') return null;
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

function bool(v) {
  if (!v || v === '' || v === '-') return false;
  const s = String(v).trim().toUpperCase();
  return s === 'YES' || s === 'TRUE' || s === '1' || s === 'MONEY CLAIMS' || s === 'ADMINISTRATIVE' || s === 'CRIMINAL' || s === 'WELFARE';
}

function isBoolField(v, keyword) {
  if (!v) return false;
  return String(v).trim().toUpperCase().includes(keyword.toUpperCase());
}

async function main() {
  const filePath = path.join(__dirname, '../../MWPTD.xlsx');
  console.log('Reading:', filePath);

  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const allRows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  // Data starts at row index 4 (row 5 in Excel, after 4 header rows)
  const dataRows = allRows.slice(4).filter(r => r[1] || r[6]); // must have SEAD No or FIRST NAME

  console.log(`Found ${dataRows.length} data rows to import.`);

  const client = await pool.connect();
  let success = 0, skipped = 0, failed = 0;
  const errors = [];

  try {
    for (let i = 0; i < dataRows.length; i++) {
      const r = dataRows[i];
      // Col indices based on row 4 headers:
      // 0:SearchID 1:SeadNo 2:Date 3:TimeIn 4:TimeOut 5:TPCT
      // 6:FirstName 7:MiddleName 8:Surname 9:Age 10:Sector 11:Sex
      // 12:Province 13:Municipality 14:Brgy 15:ActionTaken
      // 16:LadTimeIn 17:LadTimeOut 18:TPCP 19:Contact 20:Email
      // 21:LbSb 22:PostPre 23:Administrative 24:Criminal 25:Welfare 26:ClaimsIssue 27:Interviewer
      // 28:DateADR 29:TimeADR 30:DateNOC 31:TimeNOC
      // 32:Position 33:Jobsite 34:Agency
      // 35:Conf1Date 36:Conf1Time 37:Conf1Remarks
      // 38:Conf2Date 39:Conf2Time 40:Conf2Remarks
      // 41:Conf3Date 42:Conf3Time 43:Conf3Remarks
      // 44:Disposition 45:Conciliator 46:SettlementAmt 47:DateSettled 48:TotalDays

      const firstName = str(r[6]);
      const surname = str(r[8]);

      if (!firstName && !surname) { skipped++; continue; }

      const caseData = {
        search_id: str(r[1]),
        sead_no: str(r[1]),
        entry_date: excelDate(r[2]) || new Date().toISOString().split('T')[0],
        time_in: excelTime(r[3]),
        time_out: excelTime(r[4]),
        tpct: (r[5] && !isNaN(parseFloat(r[5]))) ? Math.round(parseFloat(r[5]) * 1440) : null,
        first_name: firstName || '(Unknown)',
        middle_name: str(r[7]),
        surname: surname || '(Unknown)',
        age: num(r[9]),
        sector: str(r[10]),
        sex: str(r[11]),
        province: str(r[12]),
        municipality: str(r[13]),
        barangay: str(r[14]),
        action_taken: str(r[15]),
        contact_number: str(r[19]),
        email: str(r[20]),
        lb_sb: str(r[21]),
        post_pre: str(r[22]),
        is_administrative: isBoolField(r[23], 'ADMIN') || isBoolField(r[23], 'YES'),
        is_criminal: isBoolField(r[24], 'CRIMIN') || isBoolField(r[24], 'YES'),
        is_welfare: isBoolField(r[25], 'WELFAR') || isBoolField(r[25], 'YES'),
        is_money_claims: isBoolField(r[23], 'MONEY') || isBoolField(r[24], 'MONEY') || isBoolField(r[25], 'MONEY'),
        claims_issue: str(r[26]),
        interviewer: str(r[27]),
        date_referred_adr: excelDate(r[28]),
        time_referred_adr: excelTime(r[29]),
        date_noc_sent: excelDate(r[30]),
        time_noc_sent: excelTime(r[31]),
        position: str(r[32]),
        jobsite: str(r[33]),
        philippine_recruitment_agency: str(r[34]),
        first_conference_date: excelDate(r[35]),
        first_conference_time: excelTime(r[36]),
        first_conference_remarks: str(r[37]),
        second_conference_date: excelDate(r[38]),
        second_conference_time: excelTime(r[39]),
        second_conference_remarks: str(r[40]),
        third_conference_date: excelDate(r[41]),
        third_conference_time: excelTime(r[42]),
        third_conference_remarks: str(r[43]),
        disposition: str(r[44]),
        conciliator: str(r[45]),
        settlement_amount: num(r[46]),
        date_settled: excelDate(r[47]),
        total_days_resolved: (num(r[48]) !== null && !isNaN(num(r[48]))) ? Math.round(num(r[48])) : null,
        created_by: 'Excel Import',
      };

      try {
        await client.query(`
          INSERT INTO entry_cases (
            search_id, sead_no, entry_date, time_in, time_out, tpct,
            first_name, middle_name, surname, age, sector, sex,
            province, municipality, barangay,
            action_taken, contact_number, email, lb_sb, post_pre,
            is_administrative, is_criminal, is_welfare, is_money_claims,
            claims_issue, interviewer,
            date_referred_adr, time_referred_adr, date_noc_sent, time_noc_sent,
            position, jobsite, philippine_recruitment_agency,
            first_conference_date, first_conference_time, first_conference_remarks,
            second_conference_date, second_conference_time, second_conference_remarks,
            third_conference_date, third_conference_time, third_conference_remarks,
            disposition, conciliator, settlement_amount, date_settled,
            total_days_resolved, created_by
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,
            $21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,
            $39,$40,$41,$42,$43,$44,$45,$46,$47,$48
          )
          ON CONFLICT (search_id) DO UPDATE SET
            entry_date = EXCLUDED.entry_date,
            first_name = EXCLUDED.first_name,
            surname = EXCLUDED.surname,
            updated_by = 'Excel Re-import'
        `, [
          caseData.search_id, caseData.sead_no, caseData.entry_date,
          caseData.time_in, caseData.time_out, caseData.tpct,
          caseData.first_name, caseData.middle_name, caseData.surname,
          caseData.age, caseData.sector, caseData.sex,
          caseData.province, caseData.municipality, caseData.barangay,
          caseData.action_taken, caseData.contact_number, caseData.email,
          caseData.lb_sb, caseData.post_pre,
          caseData.is_administrative, caseData.is_criminal,
          caseData.is_welfare, caseData.is_money_claims,
          caseData.claims_issue, caseData.interviewer,
          caseData.date_referred_adr, caseData.time_referred_adr,
          caseData.date_noc_sent, caseData.time_noc_sent,
          caseData.position, caseData.jobsite, caseData.philippine_recruitment_agency,
          caseData.first_conference_date, caseData.first_conference_time, caseData.first_conference_remarks,
          caseData.second_conference_date, caseData.second_conference_time, caseData.second_conference_remarks,
          caseData.third_conference_date, caseData.third_conference_time, caseData.third_conference_remarks,
          caseData.disposition, caseData.conciliator, caseData.settlement_amount,
          caseData.date_settled, caseData.total_days_resolved,
          caseData.created_by,
        ]);
        success++;
        if (success % 50 === 0) process.stdout.write(`  Imported ${success}/${dataRows.length}...\r`);
      } catch (err) {
        failed++;
        errors.push(`Row ${i + 5}: [${firstName} ${surname}] – ${err.message.split('\n')[0]}`);
      }
    }
  } finally {
    client.release();
    await pool.end();
  }

  console.log('\n=============================');
  console.log(`✅ Imported:  ${success}`);
  console.log(`⏭  Skipped:   ${skipped}`);
  console.log(`❌ Failed:    ${failed}`);
  if (errors.length) {
    console.log('\nErrors (first 20):');
    errors.slice(0, 20).forEach(e => console.log('  ', e));
  }
  console.log('=============================');
}

main().catch(err => { console.error('Fatal error:', err.message); process.exit(1); });
