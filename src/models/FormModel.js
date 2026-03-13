const db = require('../database/db');

class FormModel {
  // ==================== LAD Forms ====================
  static async createLAD(formData) {
    const query = `
      INSERT INTO lad_forms (
        case_id, name, age, form_date, address, contact_no,
        is_male, is_female, is_landbased, is_seabased,
        is_deployed, is_non_deployed,
        cause_of_action, respondent_agency, amount_involved,
        country_destination, skill_position,
        is_pre_employment, is_recruitment_violation, is_money_claims,
        is_daw, is_dae, is_ir, is_tip,
        is_repatriation, is_non_support, is_welfare_others,
        is_for_conciliation, is_for_docketing, is_for_counseling,
        is_direct_filing, is_failed_conciliation,
        action_remarks, evaluated_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
        $31, $32, $33, $34
      ) RETURNING *
    `;
    
    const values = [
      formData.case_id, formData.name, formData.age, formData.form_date,
      formData.address, formData.contact_no,
      formData.is_male, formData.is_female, formData.is_landbased, formData.is_seabased,
      formData.is_deployed, formData.is_non_deployed,
      formData.cause_of_action, formData.respondent_agency, formData.amount_involved,
      formData.country_destination, formData.skill_position,
      formData.is_pre_employment, formData.is_recruitment_violation, formData.is_money_claims,
      formData.is_daw, formData.is_dae, formData.is_ir, formData.is_tip,
      formData.is_repatriation, formData.is_non_support, formData.is_welfare_others,
      formData.is_for_conciliation, formData.is_for_docketing, formData.is_for_counseling,
      formData.is_direct_filing, formData.is_failed_conciliation,
      formData.action_remarks, formData.evaluated_by
    ];
    
    const result = await db.query(query, values);
    return result.rows[0];
  }

  static async getLADByCaseId(caseId) {
    const query = `SELECT * FROM lad_forms WHERE case_id = $1`;
    const result = await db.query(query, [caseId]);
    return result.rows[0];
  }

  // ==================== Complaint Forms ====================
  static async createComplaint(formData) {
    const query = `
      INSERT INTO complaint_forms (
        case_id, form_type, form_date, ofw_name, address, civil_status,
        contact_no, email_address,
        is_solo_parent, is_ip, is_senior_citizen, is_pwd,
        position_work, jobsite_country, monthly_salary,
        direct_employer, employer_address, principal_agency, local_recruitment_agency,
        complaint_tagalog, ofw_printed_name, certification_date
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22
      ) RETURNING *
    `;
    
    const values = [
      formData.case_id, formData.form_type, formData.form_date,
      formData.ofw_name, formData.address, formData.civil_status,
      formData.contact_no, formData.email_address,
      formData.is_solo_parent, formData.is_ip, formData.is_senior_citizen, formData.is_pwd,
      formData.position_work, formData.jobsite_country, formData.monthly_salary,
      formData.direct_employer, formData.employer_address,
      formData.principal_agency, formData.local_recruitment_agency,
      formData.complaint_tagalog, formData.ofw_printed_name, formData.certification_date
    ];
    
    const result = await db.query(query, values);
    return result.rows[0];
  }

  static async getComplaintByCaseId(caseId) {
    const query = `SELECT * FROM complaint_forms WHERE case_id = $1`;
    const result = await db.query(query, [caseId]);
    return result.rows[0];
  }

  // ==================== SENA Forms ====================
  static async createSENA(formData) {
    const query = `
      INSERT INTO sena_forms (
        case_id, reference_no, filing_date,
        requesting_party_name, requesting_party_address, requesting_party_contact,
        agency_name, agency_address, agency_contact,
        is_deployed, is_not_deployed, is_male, is_female,
        age, jobsite_country, contract_duration, length_served, position, monthly_salary,
        is_non_payment_salary, is_underpayment_salary, is_non_payment_overtime,
        is_payment_money_claims, is_refund_illegal_fees, is_release_passport,
        interviewer_name, sena_desk_officer_name
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25, $26, $27
      ) RETURNING *
    `;
    
    const values = [
      formData.case_id, formData.reference_no, formData.filing_date,
      formData.requesting_party_name, formData.requesting_party_address, formData.requesting_party_contact,
      formData.agency_name, formData.agency_address, formData.agency_contact,
      formData.is_deployed, formData.is_not_deployed, formData.is_male, formData.is_female,
      formData.age, formData.jobsite_country, formData.contract_duration,
      formData.length_served, formData.position, formData.monthly_salary,
      formData.is_non_payment_salary, formData.is_underpayment_salary, formData.is_non_payment_overtime,
      formData.is_payment_money_claims, formData.is_refund_illegal_fees, formData.is_release_passport,
      formData.interviewer_name, formData.sena_desk_officer_name
    ];
    
    const result = await db.query(query, values);
    return result.rows[0];
  }

  static async getSENAByCaseId(caseId) {
    const query = `SELECT * FROM sena_forms WHERE case_id = $1`;
    const result = await db.query(query, [caseId]);
    return result.rows[0];
  }

  // ==================== Mediation Forms ====================
  static async createMediation(formData) {
    const query = `
      INSERT INTO mediation_forms (
        case_id, reference_no, num_requesting_party, date_filed,
        client_name, client_address, client_tel,
        position, gender, jobsite,
        agency_employer, agency_address, agency_tel,
        first_conference_date, second_conference_date, third_conference_date,
        is_rv, is_mc, is_both,
        is_refund_placement_fees, is_payment_money_claims,
        disposition, settlement_amount
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23
      ) RETURNING *
    `;
    
    const values = [
      formData.case_id, formData.reference_no, formData.num_requesting_party, formData.date_filed,
      formData.client_name, formData.client_address, formData.client_tel,
      formData.position, formData.gender, formData.jobsite,
      formData.agency_employer, formData.agency_address, formData.agency_tel,
      formData.first_conference_date, formData.second_conference_date, formData.third_conference_date,
      formData.is_rv, formData.is_mc, formData.is_both,
      formData.is_refund_placement_fees, formData.is_payment_money_claims,
      formData.disposition, formData.settlement_amount
    ];
    
    const result = await db.query(query, values);
    return result.rows[0];
  }

  static async getMediationByCaseId(caseId) {
    const query = `SELECT * FROM mediation_forms WHERE case_id = $1`;
    const result = await db.query(query, [caseId]);
    return result.rows[0];
  }
}

module.exports = FormModel;
