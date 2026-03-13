const db = require('../database/db');

class CaseModel {
  // Create new case entry
  static async create(caseData) {
    const query = `
      INSERT INTO entry_cases (
        search_id, sead_no, entry_date, time_in, time_out,
        first_name, middle_name, surname, age, sex, sector,
        province, municipality, barangay,
        contact_number, email,
        action_taken, lb_sb, post_pre,
        is_administrative, is_criminal, is_welfare, is_money_claims,
        administrative_type, criminal_type, welfare_type,
        claims_issue, interviewer,
        position, jobsite, philippine_recruitment_agency,
        date_referred_adr, time_referred_adr, date_noc_sent, time_noc_sent,
        first_conference_date, first_conference_time, first_conference_remarks,
        second_conference_date, second_conference_time, second_conference_remarks,
        third_conference_date, third_conference_time, third_conference_remarks,
        disposition, conciliator, settlement_amount, date_settled,
        total_days_resolved, tpct,
        class_time_in, class_time_out, timing_tpct,
        created_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19,
        $20, $21, $22, $23, $24, $25, $26,
        $27, $28, $29, $30, $31,
        $32, $33, $34, $35,
        $36, $37, $38,
        $39, $40, $41,
        $42, $43, $44,
        $45, $46, $47, $48,
        $49, $50,
        $51, $52, $53,
        $54
      ) RETURNING *
    `;

    const values = [
      caseData.search_id, caseData.sead_no, caseData.entry_date,
      caseData.time_in, caseData.time_out,
      caseData.first_name, caseData.middle_name, caseData.surname,
      caseData.age, caseData.sex, caseData.sector,
      caseData.province, caseData.municipality, caseData.barangay,
      caseData.contact_number, caseData.email,
      caseData.action_taken, caseData.lb_sb, caseData.post_pre,
      caseData.is_administrative, caseData.is_criminal,
      caseData.is_welfare, caseData.is_money_claims,
      caseData.administrative_type, caseData.criminal_type, caseData.welfare_type,
      caseData.claims_issue, caseData.interviewer,
      caseData.position, caseData.jobsite, caseData.philippine_recruitment_agency,
      // ADR
      caseData.date_referred_adr, caseData.time_referred_adr,
      caseData.date_noc_sent, caseData.time_noc_sent,
      // Conferences
      caseData.first_conference_date, caseData.first_conference_time, caseData.first_conference_remarks,
      caseData.second_conference_date, caseData.second_conference_time, caseData.second_conference_remarks,
      caseData.third_conference_date, caseData.third_conference_time, caseData.third_conference_remarks,
      // Disposition
      caseData.disposition, caseData.conciliator, caseData.settlement_amount,
      caseData.date_settled, caseData.total_days_resolved, caseData.tpct,
      caseData.class_time_in, caseData.class_time_out, caseData.timing_tpct,
      caseData.created_by
    ];

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Get all cases with pagination
  static async getAll(limit = 50, offset = 0, filters = {}) {
    let query = `SELECT * FROM entry_cases WHERE 1=1`;
    let values = [];
    let paramCount = 1;

    // Apply filters
    if (filters.search) {
      query += ` AND (
        search_id ILIKE $${paramCount} OR
        sead_no ILIKE $${paramCount} OR
        first_name ILIKE $${paramCount} OR
        surname ILIKE $${paramCount}
      )`;
      values.push(`%${filters.search}%`);
      paramCount++;
    }

    if (filters.post_pre) {
      query += ` AND post_pre = $${paramCount}`;
      values.push(filters.post_pre);
      paramCount++;
    }

    if (filters.disposition) {
      query += ` AND disposition = $${paramCount}`;
      values.push(filters.disposition);
      paramCount++;
    }

    if (filters.date_from) {
      query += ` AND entry_date >= $${paramCount}`;
      values.push(filters.date_from);
      paramCount++;
    }

    if (filters.date_to) {
      query += ` AND entry_date <= $${paramCount}`;
      values.push(filters.date_to);
      paramCount++;
    }

    query += ` ORDER BY entry_date DESC, id DESC`;
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(limit, offset);

    const result = await db.query(query, values);
    
    // Get total count
    const countQuery = `SELECT COUNT(*) FROM entry_cases WHERE 1=1` + 
      query.substring(query.indexOf('WHERE 1=1') + 9, query.indexOf('ORDER BY'));
    const countResult = await db.query(countQuery, values.slice(0, -2));
    
    return {
      cases: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: Math.floor(offset / limit) + 1,
      pages: Math.ceil(countResult.rows[0].count / limit)
    };
  }

  // Get case by ID
  static async getById(id) {
    const query = `SELECT * FROM entry_cases WHERE id = $1`;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Get case by search_id
  static async getBySearchId(searchId) {
    const query = `SELECT * FROM entry_cases WHERE search_id = $1`;
    const result = await db.query(query, [searchId]);
    return result.rows[0];
  }

  // Update case
  static async update(id, caseData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(caseData).forEach(key => {
      if (caseData[key] !== undefined && key !== 'id' && key !== 'updated_by') {
        fields.push(`${key} = $${paramCount}`);
        values.push(caseData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    fields.push(`updated_by = $${paramCount}`);
    values.push(caseData.updated_by || 'system');
    paramCount++;

    values.push(id);

    const query = `
      UPDATE entry_cases 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Delete case
  static async delete(id) {
    const query = `DELETE FROM entry_cases WHERE id = $1 RETURNING *`;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Get case summary view
  static async getSummary(limit = 100) {
    const query = `SELECT * FROM v_case_summary LIMIT $1`;
    const result = await db.query(query, [limit]);
    return result.rows;
  }

  // Generate next search_id
  static async generateSearchId() {
    const year = new Date().getFullYear();
    const query = `
      SELECT search_id FROM entry_cases 
      WHERE search_id LIKE '${year}-%'
      ORDER BY search_id DESC 
      LIMIT 1
    `;
    const result = await db.query(query);
    
    if (result.rows.length === 0) {
      return `${year}-0001`;
    }
    
    const lastId = result.rows[0].search_id;
    const lastNumber = parseInt(lastId.split('-')[1]);
    const nextNumber = (lastNumber + 1).toString().padStart(4, '0');
    
    return `${year}-${nextNumber}`;
  }
}

module.exports = CaseModel;
