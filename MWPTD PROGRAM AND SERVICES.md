<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# understand and explain the processes and also form formats in each sheet and generate an md file

Below is a first-pass `MWPTD-PROGRAM-AND-SERVICES-7.md` you can save and refine. It explains the process flow and form formats for each visible sheet.[^1]

```markdown
# MWPTD Program and Services – Process and Form Documentation

This document explains the role, process flow, and form structure of each sheet in `MWPTD-PROGRAM-AND-SERVICES-7.xlsx`. It is written as a guide for users encoding, generating, and using the forms.

---

## 1. Sheet: ENTRY

### Purpose and Role in the Process
The **ENTRY** sheet is the main intake and monitoring log of all migrant workers who approach the office for legal assistance, conciliation, counseling, or advice. [file:1] Each row represents one client/complaint, from first contact up to ADR (Alternative Dispute Resolution) disposition and settlement. [file:1]

Data from ENTRY drives:
- Generation of detailed complaint forms (Pre-Employment / Post-Employment).
- Preparation of Legal Assistance Data (LAD) forms.
- Creation of SENA and Mediation Unit forms.
- Aggregation of statistics for the SPRS sheet. [file:1]

### Process Overview

1. **Client Arrival / Contact**
   - Client comes to the office, calls, or submits online.
   - Frontline/interviewer opens ENTRY and creates a new row. [file:1]

2. **Basic Intake Encoding**
   - Encode basic identifying information:
     - `Search ID`
     - `SEAD No.`
     - `DATE`
     - `TIME IN`, `TIME OUT`, `TPCT` (time per client at frontline)
     - Client name (First, Middle, Surname), `AGE`, `SEX`, `Sector`
     - Location (Province, Municipality, Barangay)
     - Contact number and email. [file:1]

3. **Case Classification**
   - Set `ACTION TAKEN` (e.g., `FOR CONCILIATION`, `Advice given`, etc.).
   - Encode:
     - `LB/SB` (Landbased / Seabased)
     - `POST/PRE` (Post-employment / Pre-employment)
     - Check the nature: `ADMINISTRATIVE`, `CRIMINAL`, `WELFARE`, `MONEY CLAIMS`, etc.
   - Encode `CLAIMS/ISSUE` (short description). [file:1]

4. **ADR Referral and Notice of Conference**
   - `DATE REFERRED TO ADR`, `TIME REFERRED TO ADR`
   - `DATE NOC SENT`, `TIME NOC SENT`
   - Encode job-related info: `POSITION`, `JOBSITE`, `PHILIPPINE RECRUITMENT AGENCY`. [file:1]

5. **Conference Tracking (ADR Conferences)**
   - For **FIRST**, **SECOND**, and **THIRD CONFERENCE**:
     - `DATE`, `TIME`, `REMARKS` per conference. [file:1]
   - Track whether settlement was reached or case moved to NLRC or other forum.

6. **Disposition and Closure**
   - `DISPOSITION` (e.g., SETTLED, NLRC, etc.).
   - `CONCILIATOR`
   - `SETTLEMENT AMOUNT`
   - `DATE SETTLED`
   - `TOTAL NUMBER OF DAYS RESOLVED`. [file:1]

### Form / Column Format

Key columns in ENTRY (logical grouping): [file:1]

- **Identification & Timing**
  - `Search ID`
  - `SEAD No.`
  - `DATE`
  - `TIME IN`, `TIME OUT`, `TPCT` (frontline)
- **Client Profile**
  - `FIRST NAME`, `MIDDLE NAME`, `SURNAME`
  - `AGE`
  - `Sector` (e.g., Solo Parent, IP, Senior Citizen)
  - `SEX`
  - `PROVINCE`, `MUNICIPALITY`, `BRGY`
- **Frontline Action**
  - `ACTION TAKEN` (e.g., FOR CONCILIATION, FOR COUNSELING, ADVICE GIVEN)
  - `TIME IN`, `TIME OUT`, `TPCP` (time for conciliation processing)
  - `CONTACT NUMBER`, `Email`
- **Case Category**
  - `LB/SB` (Landbased/Seabased)
  - `POST/PRE` (Post-employment/Pre-employment)
  - Flags/columns for `ADMINISTRATIVE`, `CRIMINAL`, `WELFARE`, `MONEY CLAIMS`
  - `CLAIMS/ISSUE` (text)
  - `INTERVIEWER` [file:1]
- **ADR / NOC**
  - `DATE REFERRED TO ADR`, `TIME REFERRED TO ADR`
  - `DATE NOC SENT`, `TIME NOC SENT` [file:1]
- **Employment Details**
  - `POSITION`
  - `JOBSITE` (country)
  - `PHILIPPINE RECRUITMENT AGENCY` [file:1]
- **Conferences (ADR)**
  - `DATE`, `TIME`, `REMARKS` for:
    - First Conference
    - Second Conference
    - Third Conference [file:1]
- **Final Outcome**
  - `DISPOSITION`
  - `CONCILIATOR`
  - `SETTLEMENT AMOUNT`
  - `DATE SETTLED`
  - `TOTAL NUMBER OF DAYS RESOLVED` [file:1]

---

## 2. Sheet: LAD (Legal Assistance Data Form)

### Purpose
The **LAD** sheet is a structured legal assistance form used to document one client’s personal information, case details, classification, and actions taken by the Migrant Workers Protection Division (MWPTD). [file:1] It is essentially a printable/one-case-per-sheet form generated from ENTRY data.

### Process Usage

1. Select a case from ENTRY.
2. Auto-populate (or manually fill) LAD with:
   - Client identity.
   - Case details and classification.
   - Nature of cause/s, actions taken. [file:1]
3. Print and sign:
   - Client acknowledges the data privacy notice and signs.
   - MWPTD evaluator signs the “Evaluated by” section. [file:1]

### Layout / Form Sections

1. **Header**
   - Regional Office name and full address. [file:1]

2. **I. PERSONAL INFORMATION**
   - `Name`
   - `Age`
   - `Date`
   - `Address`
   - `Contact No.`
   - Sex and deployment category as checkboxes/True-False:
     - Male, Female
     - Landbased / Seabased
     - Deployed / Non-Deployed. [file:1]

3. **II. DETAILS OF LEGAL ASSISTANCE REQUESTED**
   - `Cause/s of Action/Issues/s` – e.g., MONEY CLAIMS.
   - `Respondent/Agency` – local recruitment agency or employer.
   - `Amount Involved`
   - `Country of Destination`
   - `Skill/Position`. [file:1]

4. **MWPTD-Only Portion (DO NOT FILL OUT BY CLIENT)**
   - “NATURE OF CAUSE/S OF ACTION/ISSUE/S”:
     - ADMINISTRATIVE (Pre-Employment, Recruitment Violation, Money Claims, DAW, DAE)
     - CRIMINAL (IR, TIP)
     - WELFARE (Repatriation, Non-support, Others). [file:1]
   - `ACTION/S TAKEN`:
     - For Conciliation, For Docketing, For Counseling
     - Direct Filing, Failed Conciliation, IR, plus remarks. [file:1]
   - `Evaluated by:` (name of MWPTD staff). [file:1]

5. **ACKNOWLEDGMENT AND CONSENT**
   - Data Privacy Notice acceptance text.
   - Client signature line: “Signature over printed name”. [file:1]

---

## 3. Sheet: Copy of LAD

### Purpose
The **Copy of LAD** sheet is a template/variant of the LAD form used for another case, with similar structure but separate fields (including a link to an external file). [file:1] It appears to be a working copy/template for another client (e.g., Jesseca C. Canto). [file:1]

### Structure
- Same sections as LAD:
  - Header, Personal Information, Details of Legal Assistance, MWPTD Use Only, Actions Taken, Acknowledgment and Consent. [file:1]

Use it as:
- A pattern for duplicating LAD structure.
- A reference for layout/formatting when generating new LAD forms programmatically.

---

## 4. Sheet: PRE-Employment)

### Purpose
The **PRE-Employment)** sheet is a “Request for Conciliation of Complaint” form for **Pre-Employment** cases. [file:1] It captures detailed information about the OFW, recruitment chain, and complaint narrative in Tagalog. [file:1]

### Process Usage

1. Identify that the case from ENTRY is **Pre-Employment**.
2. Populate this sheet with:
   - OFW details.
   - Sector indicators.
   - Jobsite and agency information.
   - Complaint narrative (Tagalog). [file:1]
3. Have the OFW sign the certification at the bottom.
4. Use this form as the base for SENA and ADR referral. [file:1]

### Form Layout

1. **Header**
   - Republic of the Philippines, DEPARTMENT OF MIGRANT WORKERS, CARAGA REGIONAL OFFICE, contact numbers, email. [file:1]
   - Title: “REQUEST FOR CONCILIATION OF COMPLAINT (Pre-Employment)”. [file:1]

2. **OFW Information**
   - `Date`
   - `Name of OFW`
   - `Address`
   - `Civil Status`
   - `Contact No.`
   - `Email address` [file:1]
   - `Sector`:
     - Solo Parent (0.0/checked)
     - IP (0.0)
     - Senior Citizen (0.0)
     - PWD (0.0). [file:1]

3. **Employment / Agency Information**
   - `Position/Work`
   - `Jobsite/Country`
   - `Monthly Salary`
   - `Direct Employer`
   - `Address of Employer`
   - `Principal Agency`
   - `Local Recruitment Agency` [file:1]

4. **Complaint Section**
   - Label: `COMPLAINT/S TAGALOG`
   - Several blank lines (`___________________________________________________________________`) for narrative. [file:1]

5. **Certification and Signature**
   - Statement certifying correctness of information.
   - Space for OFW printed name and signature. [file:1]

---

## 5. Sheet: POST-Employment

### Purpose
The **POST-Employment** sheet is the corresponding “Request for Conciliation of Complaint” form for **Post-Employment** cases (e.g., issues during or after deployment, salary, benefits, repatriation). [file:1]

### Process Usage

1. For cases flagged as POST-EMPLOYMENT in ENTRY, open this sheet.
2. Populate:
   - OFW data, job details, agency.
   - Complaint narrative (Tagalog).
   - ID number (linked to ENTRY row). [file:1]
3. OFW signs the certification. [file:1]

### Form Layout

1. **Header**
   - Same DMW CARAGA header and contact info.
   - Title: “REQUEST FOR CONCILIATION OF COMPLAINT (Post - Employment)”.
   - Includes `ID` (e.g., 74). [file:1]

2. **OFW and Job Information**
   - `Date`
   - `Name of OFW`
   - `Address`
   - `Civil Status`
   - `Contact No.`
   - `Email address`
   - Sector fields similar to Pre-Employment (Solo Parent, IP, Senior Citizen). [file:1]
   - `Position/Work`
   - `Jobsite/Country`
   - `Monthly Salary`
   - `Direct Employer`
   - `Address of Employer`
   - `Principal Agency`
   - `Local Recruitment Agency`. [file:1]

3. **Complaint Section**
   - `COMPLAINT/S TAGALOG` with empty rows for narrative. [file:1]

4. **Certification**
   - “I hereby certify…” statement.
   - Printed name and signature line for the OFW. [file:1]

---

## 6. Sheet: MEDIATION UNIT

### Purpose
The **MEDIATION UNIT** sheet is a POEA conciliation/mediation form used by the SENA/mediation unit to schedule conferences and record the nature of the case and disposition. [file:1]

### Process Usage

1. Use after a case has been referred for ADR and is now under POEA conciliation/mediation.
2. Fill in:
   - Deployment status, date filed, Ref No., ID.
   - Name and address of requesting party.
   - Position, gender, jobsite, agency, and nature (RV, MC, Both).
   - Reliefs prayed for and final disposition. [file:1]

### Layout

- **Header**: “Single Entry Approach (SENA) – POEA CONCILIATION / MEDIATION UNIT”. [file:1]
- **Case Metadata**
  - `Ref. No.`
  - `No. of Requesting Party`
  - `Date Filed`, `Disposed`
  - `ID` (linked to ENTRY). [file:1]
- **Client Information**
  - `NAME`
  - `Address / Tel. No.`
  - `Position`, `Gender`
  - `Jobsite`
  - `Agency / Employer`, `Address / Tel. No.` [file:1]
- **Conference Schedule**
  - Slots for `1st`, `2nd`, `3rd` conference. [file:1]
- **Nature / Reliefs**
  - `Nature`: RV, MC, Both.
  - `RELIEF/S PRAYED FOR`: Refund of placement fees, return of travel documents, deployment/redeployment, payment of money claims, etc. [file:1]
- **Disposition**
  - Options: Withdrawn/Dropped, Referred for Docketing, Adj. to NLRC, Others, Settled (with amount).
  - Certificate of Non-Forum Shopping text and signature lines (client and SENA Desk Officer). [file:1]

---

## 7. Sheet: SENA FORM

### Purpose
The **SENA FORM** sheet is the DMW-SENA Form No. 2, used to formally log a request for assistance under the Single-Entry Approach for overseas Filipino workers. [file:1]

### Process Usage

1. For a case eligible for SENA, after basic ENTRY encoding and legal assistance classification:
   - Fill the SENA FORM with client and agency details.
   - Mark the nature of work, claims, and relief prayed for.
   - SENA Desk Officer records actions taken. [file:1]

### Layout / Sections

1. **Header**
   - DMW-SENA Form No. 2.
   - DMW CARAGA Region XIII – ADR Division; address and filing date. [file:1]
   - “SINGLE-ENTRY APPROACH (SEnA)” and Reference No.: `SEAD-____-____-____` plus `ID`. [file:1]

2. **Requesting Party and Agency**
   - `Name of Requesting Party`
   - `Name of Philippine Recruitment Agency`
   - Both with addresses and contact details. [file:1]

3. **Status and Profile**
   - Deployed / Not Deployed checkboxes.
   - Male / Female checkboxes.
   - Age.
   - Jobsite/Country of deployment.
   - Contract duration and length served.
   - Position and monthly salary. [file:1]

4. **Actions Taken at Employer / POLO Level**
   - Fields describing what has already been done.
   - Complaints filed at other offices (date, office, nature of case). [file:1]

5. **CLAIMS/ISSUES and RELIEF PRAYED FOR**
   - Contract violations: non-payment/underpayment of salary, overtime, rest day, leaves, holiday pay, illegal deductions, non-provision of transport/food/accommodation, etc. [file:1]
   - Other money claims, delayed payment issues.
   - Non-monetary issues: withholding of passport/documents, illegal termination, etc.
   - RELIEF PRAYED FOR:
     - Payment of money claims
     - Refund of illegally collected fees
     - Release of passport and documents
     - Correction of time of payment
     - Others (specify). [file:1]

6. **Action Taken / To Be Taken (Desk Officer)**
   - Advised and counselled.
   - Advised to go back to employer level.
   - Set initial conference.
   - Referred to other agency.
   - Others. [file:1]

7. **Signatures**
   - Printed name and signature of Requesting Party (with date).
   - Interviewer (name and signature).
   - SENA Desk Officer (name and signature). [file:1]

---

## 8. Sheet: form

### Purpose
The **form** sheet is another “REQUEST FOR CONCILIATION OF COMPLAINT (Pre-Employment)” template, evidently tied to a specific sample case (Ramona D. Cerro). [file:1] It serves as a working template for pre-employment complaint forms.

### Structure
- Same DMW CARAGA header as other complaint sheets.
- Fields:
  - `Date`
  - `Name of OFW`
  - `Address`
  - `Civil Status`
  - `Contact No.`
  - `Email address`
  - Sector tags (Solo Parent, IP, Senior Citizen, PWD).
  - `Position/Work`
  - `Jobsite/Country`
  - `Monthly Salary`
  - `Direct Employer`
  - `Address of Employer`
  - `Principal Agency`
  - `Local Recruitment Agency` [file:1]
- COMPLAINT/S Tagalog narrative lines.
- Certification and signature section (as in Pre-Employment sheet). [file:1]

---

## 9. Sheet: Copy of Form

### Purpose
The **Copy of Form** sheet is a detailed case log for one ENTRY record, linking front-line, ADR, and disposition data. [file:1] It is essentially a printable or verbose version of a specific row from ENTRY, including date/time of conferences and settlement.

### Process Usage

- Used to:
  - Document all time stamps and intermediate results for a specific complaint.
  - Provide a printable case summary. [file:1]

### Layout

Key fields: [file:1]

- `Date Received/Filed`
- `SEAD No.`
- `Interview (IN/OUT)`
- `Intake (IN/OUT)`
- `SEARCH ID`
- `Complainant`
- `Contact #`
- `Email Address`
- `Gender`
- `Age and CS`
- `Jobsite`
- `Sector`, `Barangay`, `Municipality/City`, `Province`
- `Category` (Landbased/Seabased)
- `PRA`, `PRA Contact #`, `PRA Email`
- `Nature of Complaints` (POST-EMPLOYEMENT / PRE-EMPLOYMENT)
- `Claims / Issues`
- ADR timings:
  - `Date referred to ADR`, `Time referred to ADR`
  - `Date NOC sent`, `Time NOC sent`
  - `Date of First/Second/Third Conference`, `Time`, `Remarks`
- Summary:
  - `# of Conferences`
  - `Disposition`
  - `Amount`
  - `Date Settled`
  - `Conciliator`
  - `Interviewer`
  - `NUMBER OF DAYS RESOLVED`. [file:1]

---

## 10. Sheet: SPRS

### Purpose
The **SPRS** sheet is a performance reporting sheet that summarizes physical accomplishments and targets for the Migrant Workers Protection Division. [file:1] It collects monthly sex-disaggregated statistics for legal assistance and ADR activities.

### Process Usage

1. Use encoded data from ENTRY and other sheets to summarize monthly counts:
   - Number of clients provided with legal assistance (male/female).
   - Number of cases referred to ADR.
   - Number of recruitment violation complaints, disciplinary actions, etc. [file:1]
2. Fill in `Physical Accomplishment` per month and compute annual totals and % vs target. [file:1]

### Layout

- Columns:
  - `Strategic Objectives/ Programs/ Projects/ Activities`
  - `Indicators`
  - `2026 Target`
  - `Physical Accomplishment` by month (JAN–DEC)
  - `TOTAL`
  - `% Change` (2026 vs 2025)
  - `% of Accomp vs. Annual Target`
  - `REMARKS (Contributing/ Hindering Factors)`. [file:1]

- Example indicator:
  - “1. Number of clients provided with legal assistance” with:
    - Male
    - Female
    - Sub-indicators (1.1, 1.2, … for IR, TIP, ADR referrals, RV complaints, DAE/DAW, etc.). [file:1]

---

## Overall Process Flow (Narrative)

1. **Intake & Initial Logging**
   - All incoming cases are first recorded in ENTRY with basic client and case details. [file:1]

2. **Form Generation**
   - Depending on case type:
     - Pre-employment → Pre-Employment/`form` sheet.
     - Post-employment → POST-Employment sheet.
   - Legal Assistance classification and documentation → LAD / Copy of LAD. [file:1]

3. **SENA and Mediation**
   - For cases needing SENA:
     - Fill SENA FORM (DMW-SENA Form No. 2).
     - Engage MEDIATION UNIT, schedule conferences and record dispositions. [file:1]

4. **ADR Conferences and Outcome**
   - Conferences scheduled and tracked in ENTRY and Copy of Form.
   - Final disposition (Settled, referred to NLRC, etc.) and settlement amount recorded. [file:1]

5. **Reporting**
   - Monthly totals by sex and category are aggregated into SPRS for monitoring targets and performance. [file:1]

---

If you want, I can next:  
- Normalize these into a more technical spec (field names, data types, validation rules), or  
- Draft user instructions for staff on how to fill each form step-by-step.
  
What’s more useful for you right now: a developer-oriented data dictionary or a staff-oriented filling guide?  

<user_response_autocomplete>
I need a data dictionary for each column
Please make a filling guide for frontline staff
Both data dictionary and filling guide are needed
</user_response_autocomplete>
```

<div align="center">⁂</div>

[^1]: MWPTD-PROGRAM-AND-SERVICES-7.xlsx

