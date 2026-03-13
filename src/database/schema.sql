-- MWPTD Database Schema
-- Version 1.0

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLE: entry_cases
-- Main intake and monitoring log of all cases
-- =====================================================
CREATE TABLE IF NOT EXISTS entry_cases (
    id SERIAL PRIMARY KEY,
    search_id VARCHAR(50) UNIQUE,
    sead_no VARCHAR(50),
    
    -- Date and Time
    entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
    time_in TIME,
    time_out TIME,
    tpct INTEGER, -- Time per client at frontline (minutes)
    
    -- Client Information
    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    surname VARCHAR(100) NOT NULL,
    age INTEGER,
    sex VARCHAR(10),
    sector VARCHAR(50), -- Solo Parent, IP, Senior Citizen, PWD
    
    -- Location
    province VARCHAR(100),
    municipality VARCHAR(100),
    barangay VARCHAR(100),
    
    -- Contact
    contact_number VARCHAR(50),
    email VARCHAR(100),
    
    -- Case Classification
    action_taken VARCHAR(100), -- FOR CONCILIATION, ADVICE GIVEN, etc.
    lb_sb VARCHAR(20), -- Landbased / Seabased
    post_pre VARCHAR(20), -- Post-employment / Pre-employment
    
    -- Nature of Case (flags)
    is_administrative BOOLEAN DEFAULT FALSE,
    is_criminal BOOLEAN DEFAULT FALSE,
    is_welfare BOOLEAN DEFAULT FALSE,
    is_money_claims BOOLEAN DEFAULT FALSE,
    
    claims_issue TEXT,
    interviewer VARCHAR(100),
    
    -- ADR Information
    date_referred_adr DATE,
    time_referred_adr TIME,
    date_noc_sent DATE,
    time_noc_sent TIME,
    
    -- Employment Details
    position VARCHAR(100),
    jobsite VARCHAR(100), -- Country
    philippine_recruitment_agency VARCHAR(200),
    
    -- Conferences
    first_conference_date DATE,
    first_conference_time TIME,
    first_conference_remarks TEXT,
    
    second_conference_date DATE,
    second_conference_time TIME,
    second_conference_remarks TEXT,
    
    third_conference_date DATE,
    third_conference_time TIME,
    third_conference_remarks TEXT,
    
    -- Disposition
    disposition VARCHAR(100), -- SETTLED, NLRC, etc.
    conciliator VARCHAR(100),
    settlement_amount DECIMAL(15, 2),
    date_settled DATE,
    total_days_resolved INTEGER,
    
    -- System fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);

-- =====================================================
-- TABLE: lad_forms
-- Legal Assistance Data forms
-- =====================================================
CREATE TABLE IF NOT EXISTS lad_forms (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES entry_cases(id) ON DELETE CASCADE,
    
    -- Personal Information
    name VARCHAR(300),
    age INTEGER,
    form_date DATE,
    address TEXT,
    contact_no VARCHAR(50),
    
    -- Deployment Status (checkboxes)
    is_male BOOLEAN DEFAULT FALSE,
    is_female BOOLEAN DEFAULT FALSE,
    is_landbased BOOLEAN DEFAULT FALSE,
    is_seabased BOOLEAN DEFAULT FALSE,
    is_deployed BOOLEAN DEFAULT FALSE,
    is_non_deployed BOOLEAN DEFAULT FALSE,
    
    -- Legal Assistance Details
    cause_of_action TEXT,
    respondent_agency VARCHAR(300),
    amount_involved DECIMAL(15, 2),
    country_destination VARCHAR(100),
    skill_position VARCHAR(100),
    
    -- MWPTD Classification
    -- Administrative
    is_pre_employment BOOLEAN DEFAULT FALSE,
    is_recruitment_violation BOOLEAN DEFAULT FALSE,
    is_money_claims BOOLEAN DEFAULT FALSE,
    is_daw BOOLEAN DEFAULT FALSE,
    is_dae BOOLEAN DEFAULT FALSE,
    
    -- Criminal
    is_ir BOOLEAN DEFAULT FALSE,
    is_tip BOOLEAN DEFAULT FALSE,
    
    -- Welfare
    is_repatriation BOOLEAN DEFAULT FALSE,
    is_non_support BOOLEAN DEFAULT FALSE,
    is_welfare_others BOOLEAN DEFAULT FALSE,
    
    -- Actions Taken
    is_for_conciliation BOOLEAN DEFAULT FALSE,
    is_for_docketing BOOLEAN DEFAULT FALSE,
    is_for_counseling BOOLEAN DEFAULT FALSE,
    is_direct_filing BOOLEAN DEFAULT FALSE,
    is_failed_conciliation BOOLEAN DEFAULT FALSE,
    action_remarks TEXT,
    
    evaluated_by VARCHAR(100),
    client_signature TEXT, -- Base64 or path
    acknowledgment_date DATE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: complaint_forms
-- Pre-Employment and Post-Employment complaint forms
-- =====================================================
CREATE TABLE IF NOT EXISTS complaint_forms (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES entry_cases(id) ON DELETE CASCADE,
    form_type VARCHAR(20) NOT NULL, -- PRE or POST
    
    -- OFW Information
    form_date DATE,
    ofw_name VARCHAR(300),
    address TEXT,
    civil_status VARCHAR(50),
    contact_no VARCHAR(50),
    email_address VARCHAR(100),
    
    -- Sector
    is_solo_parent BOOLEAN DEFAULT FALSE,
    is_ip BOOLEAN DEFAULT FALSE,
    is_senior_citizen BOOLEAN DEFAULT FALSE,
    is_pwd BOOLEAN DEFAULT FALSE,
    
    -- Employment Information
    position_work VARCHAR(100),
    jobsite_country VARCHAR(100),
    monthly_salary DECIMAL(15, 2),
    direct_employer VARCHAR(300),
    employer_address TEXT,
    principal_agency VARCHAR(300),
    local_recruitment_agency VARCHAR(300),
    
    -- Complaint
    complaint_tagalog TEXT,
    
    -- Certification
    ofw_printed_name VARCHAR(300),
    ofw_signature TEXT, -- Base64 or path
    certification_date DATE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: sena_forms
-- Single Entry Approach forms (DMW-SENA Form No. 2)
-- =====================================================
CREATE TABLE IF NOT EXISTS sena_forms (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES entry_cases(id) ON DELETE CASCADE,
    
    reference_no VARCHAR(50),
    filing_date DATE,
    
    -- Requesting Party
    requesting_party_name VARCHAR(300),
    requesting_party_address TEXT,
    requesting_party_contact VARCHAR(50),
    
    -- Agency
    agency_name VARCHAR(300),
    agency_address TEXT,
    agency_contact VARCHAR(50),
    
    -- Status
    is_deployed BOOLEAN DEFAULT FALSE,
    is_not_deployed BOOLEAN DEFAULT FALSE,
    is_male BOOLEAN DEFAULT FALSE,
    is_female BOOLEAN DEFAULT FALSE,
    age INTEGER,
    jobsite_country VARCHAR(100),
    contract_duration VARCHAR(50),
    length_served VARCHAR(50),
    position VARCHAR(100),
    monthly_salary DECIMAL(15, 2),
    
    -- Actions at Employer/POLO Level
    actions_taken_description TEXT,
    complaints_filed_elsewhere TEXT,
    
    -- Claims/Issues (checkboxes)
    is_non_payment_salary BOOLEAN DEFAULT FALSE,
    is_underpayment_salary BOOLEAN DEFAULT FALSE,
    is_non_payment_overtime BOOLEAN DEFAULT FALSE,
    is_non_payment_rest_day BOOLEAN DEFAULT FALSE,
    is_non_payment_leaves BOOLEAN DEFAULT FALSE,
    is_non_payment_holiday BOOLEAN DEFAULT FALSE,
    is_illegal_deductions BOOLEAN DEFAULT FALSE,
    is_non_provision_transport BOOLEAN DEFAULT FALSE,
    is_non_provision_food BOOLEAN DEFAULT FALSE,
    is_non_provision_accommodation BOOLEAN DEFAULT FALSE,
    is_other_money_claims BOOLEAN DEFAULT FALSE,
    is_delayed_payment BOOLEAN DEFAULT FALSE,
    is_withholding_passport BOOLEAN DEFAULT FALSE,
    is_illegal_termination BOOLEAN DEFAULT FALSE,
    
    other_claims TEXT,
    
    -- Relief Prayed For
    is_payment_money_claims BOOLEAN DEFAULT FALSE,
    is_refund_illegal_fees BOOLEAN DEFAULT FALSE,
    is_release_passport BOOLEAN DEFAULT FALSE,
    is_correction_payment_time BOOLEAN DEFAULT FALSE,
    relief_others TEXT,
    
    -- Action by Desk Officer
    is_advised_counselled BOOLEAN DEFAULT FALSE,
    is_advised_employer_level BOOLEAN DEFAULT FALSE,
    is_set_initial_conference BOOLEAN DEFAULT FALSE,
    is_referred_other_agency BOOLEAN DEFAULT FALSE,
    desk_officer_action_others TEXT,
    
    -- Signatures
    requesting_party_signature TEXT,
    requesting_party_date DATE,
    interviewer_name VARCHAR(100),
    interviewer_signature TEXT,
    sena_desk_officer_name VARCHAR(100),
    sena_desk_officer_signature TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: mediation_forms
-- POEA Conciliation/Mediation Unit forms
-- =====================================================
CREATE TABLE IF NOT EXISTS mediation_forms (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES entry_cases(id) ON DELETE CASCADE,
    
    reference_no VARCHAR(50),
    num_requesting_party INTEGER,
    date_filed DATE,
    date_disposed DATE,
    
    -- Client Information
    client_name VARCHAR(300),
    client_address TEXT,
    client_tel VARCHAR(50),
    position VARCHAR(100),
    gender VARCHAR(10),
    jobsite VARCHAR(100),
    agency_employer VARCHAR(300),
    agency_address TEXT,
    agency_tel VARCHAR(50),
    
    -- Conference Schedule
    first_conference_date DATE,
    second_conference_date DATE,
    third_conference_date DATE,
    
    -- Nature
    is_rv BOOLEAN DEFAULT FALSE, -- Recruitment Violation
    is_mc BOOLEAN DEFAULT FALSE, -- Money Claims
    is_both BOOLEAN DEFAULT FALSE,
    
    -- Reliefs Prayed For
    is_refund_placement_fees BOOLEAN DEFAULT FALSE,
    is_return_travel_docs BOOLEAN DEFAULT FALSE,
    is_deployment_redeployment BOOLEAN DEFAULT FALSE,
    is_payment_money_claims BOOLEAN DEFAULT FALSE,
    relief_others TEXT,
    
    -- Disposition
    disposition VARCHAR(50), -- Withdrawn, Referred, Settled, etc.
    settlement_amount DECIMAL(15, 2),
    
    -- Signatures
    client_signature TEXT,
    sena_desk_officer_signature TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: sprs_reports
-- Statistical Performance Reporting System
-- =====================================================
CREATE TABLE IF NOT EXISTS sprs_reports (
    id SERIAL PRIMARY KEY,
    report_year INTEGER NOT NULL,
    report_month INTEGER NOT NULL, -- 1-12
    
    -- Legal Assistance
    legal_assistance_male INTEGER DEFAULT 0,
    legal_assistance_female INTEGER DEFAULT 0,
    
    -- ADR Referrals
    adr_referrals_male INTEGER DEFAULT 0,
    adr_referrals_female INTEGER DEFAULT 0,
    
    -- Recruitment Violations
    rv_complaints_male INTEGER DEFAULT 0,
    rv_complaints_female INTEGER DEFAULT 0,
    
    -- Illegal Recruitment
    ir_complaints_male INTEGER DEFAULT 0,
    ir_complaints_female INTEGER DEFAULT 0,
    
    -- TIP Cases
    tip_cases_male INTEGER DEFAULT 0,
    tip_cases_female INTEGER DEFAULT 0,
    
    -- DAE/DAW
    dae_male INTEGER DEFAULT 0,
    dae_female INTEGER DEFAULT 0,
    daw_male INTEGER DEFAULT 0,
    daw_female INTEGER DEFAULT 0,
    
    -- Settlement
    settled_cases INTEGER DEFAULT 0,
    total_settlement_amount DECIMAL(15, 2) DEFAULT 0,
    
    -- Full SPRS data (JSON per month, all indicators)
    sprs_data JSONB DEFAULT '{}',
    
    remarks TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    
    UNIQUE(report_year, report_month)
);

-- =====================================================
-- TABLE: users
-- System users and authentication
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    email VARCHAR(100),
    role VARCHAR(50) NOT NULL, -- admin, frontline, conciliator, viewer
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: audit_logs
-- System audit trail
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    table_name VARCHAR(50),
    record_id INTEGER,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INDEXES for performance
-- =====================================================
CREATE INDEX idx_entry_cases_search_id ON entry_cases(search_id);
CREATE INDEX idx_entry_cases_sead_no ON entry_cases(sead_no);
CREATE INDEX idx_entry_cases_date ON entry_cases(entry_date);
CREATE INDEX idx_entry_cases_surname ON entry_cases(surname);
CREATE INDEX idx_lad_forms_case_id ON lad_forms(case_id);
CREATE INDEX idx_complaint_forms_case_id ON complaint_forms(case_id);
CREATE INDEX idx_sena_forms_case_id ON sena_forms(case_id);
CREATE INDEX idx_mediation_forms_case_id ON mediation_forms(case_id);
CREATE INDEX idx_sprs_reports_year_month ON sprs_reports(report_year, report_month);

-- Migration: add sprs_data column for existing databases
ALTER TABLE sprs_reports ADD COLUMN IF NOT EXISTS sprs_data JSONB DEFAULT '{}';
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- =====================================================
-- TRIGGERS for updated_at timestamps
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_entry_cases_updated_at BEFORE UPDATE ON entry_cases
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lad_forms_updated_at BEFORE UPDATE ON lad_forms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_complaint_forms_updated_at BEFORE UPDATE ON complaint_forms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sena_forms_updated_at BEFORE UPDATE ON sena_forms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mediation_forms_updated_at BEFORE UPDATE ON mediation_forms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INSERT default admin user
-- Password: admin123 (should be changed after first login)
-- =====================================================
INSERT INTO users (username, password_hash, full_name, role)
VALUES ('admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'System Administrator', 'admin')
ON CONFLICT (username) DO NOTHING;

-- =====================================================
-- VIEWS for reporting
-- =====================================================
CREATE OR REPLACE VIEW v_case_summary AS
SELECT 
    e.id,
    e.search_id,
    e.sead_no,
    e.entry_date,
    CONCAT(e.first_name, ' ', e.surname) as full_name,
    e.sex,
    e.age,
    e.post_pre,
    e.lb_sb,
    e.action_taken,
    e.disposition,
    e.settlement_amount,
    e.date_settled,
    e.total_days_resolved,
    e.conciliator
FROM entry_cases e
ORDER BY e.entry_date DESC;

CREATE OR REPLACE VIEW v_monthly_statistics AS
SELECT 
    EXTRACT(YEAR FROM entry_date) as year,
    EXTRACT(MONTH FROM entry_date) as month,
    COUNT(*) as total_cases,
    COUNT(CASE WHEN sex = 'Male' THEN 1 END) as male_count,
    COUNT(CASE WHEN sex = 'Female' THEN 1 END) as female_count,
    COUNT(CASE WHEN disposition = 'SETTLED' THEN 1 END) as settled_count,
    SUM(CASE WHEN disposition = 'SETTLED' THEN settlement_amount ELSE 0 END) as total_settlement,
    AVG(total_days_resolved) as avg_days_resolved
FROM entry_cases
GROUP BY EXTRACT(YEAR FROM entry_date), EXTRACT(MONTH FROM entry_date)
ORDER BY year DESC, month DESC;
