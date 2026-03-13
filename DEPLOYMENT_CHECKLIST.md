# MWPTD System - Deployment Checklist

Use this checklist when deploying the MWPTD System to production or new workstations.

## Pre-Deployment

### System Requirements Verification
- [ ] Windows 10/11 (64-bit) installed
- [ ] At least 4GB RAM available
- [ ] At least 10GB free disk space
- [ ] Administrator access to computer
- [ ] Stable internet connection (for initial setup)

### Software Installation
- [ ] Node.js 18+ installed and verified (`node --version`)
- [ ] PostgreSQL 12+ installed and running
- [ ] pgAdmin 4 installed (optional but recommended)
- [ ] Text editor installed (Notepad++, VS Code, etc.)

### Database Preparation
- [ ] PostgreSQL service is running
- [ ] postgres user password is known
- [ ] Port 5432 is available (not blocked by firewall)
- [ ] Database backup location prepared

## Installation

### File Setup
- [ ] System files extracted to appropriate location
- [ ] Folder has read/write permissions
- [ ] Path does not contain special characters

### Dependency Installation
- [ ] Opened Command Prompt/PowerShell as Administrator
- [ ] Navigated to system folder
- [ ] Ran `npm install` successfully
- [ ] All dependencies installed without errors
- [ ] node_modules folder created

### Configuration
- [ ] `.env` file exists in root folder
- [ ] DB_HOST configured correctly
- [ ] DB_PORT set to 5432 (or custom port)
- [ ] DB_NAME set to MWPTD_db
- [ ] DB_USER configured (usually 'postgres')
- [ ] DB_PASSWORD set correctly
- [ ] Tested database connection credentials

### Database Initialization
- [ ] Created `MWPTD_db` database in PostgreSQL
- [ ] Ran `npm run init-db` successfully
- [ ] All tables created (verify in pgAdmin)
- [ ] Default admin user created
- [ ] Database views created
- [ ] Triggers installed
- [ ] Indexes created

## First Launch

### System Startup
- [ ] Ran `npm start` command
- [ ] Application window opened
- [ ] No console errors displayed
- [ ] Login page loaded correctly
- [ ] UI elements display properly

### Authentication Test
- [ ] Logged in with default credentials (admin/admin123)
- [ ] Login successful
- [ ] Dashboard loaded
- [ ] User info displayed in header
- [ ] Menu items accessible

### Core Functionality Tests
- [ ] Dashboard statistics load (even if zeros)
- [ ] "New Case Entry" opens
- [ ] Search ID auto-generates
- [ ] Test case can be created
- [ ] Test case appears in "All Cases"
- [ ] Case can be viewed
- [ ] Case can be edited
- [ ] Search function works
- [ ] Filters work

### Forms Test
- [ ] LAD form can be accessed
- [ ] Pre-employment form loads
- [ ] Post-employment form loads
- [ ] SENA form available
- [ ] Mediation form accessible

### Reporting Test
- [ ] SPRS Report opens
- [ ] Month/year selector works
- [ ] Data can be entered
- [ ] Report can be saved
- [ ] Print preview works
- [ ] Statistics page loads
- [ ] Charts display (may be empty)

### Data Management
- [ ] CSV export works
- [ ] Exported file opens in Excel
- [ ] Print functionality works on all forms
- [ ] Data persists after application restart

## Security Configuration

### User Management
- [ ] Changed default admin password
- [ ] New password is strong (8+ chars, mixed case, numbers)
- [ ] Password documented securely
- [ ] Created additional user accounts
- [ ] Assigned appropriate roles
- [ ] Tested login with new users
- [ ] Verified role-based access

### Database Security
- [ ] PostgreSQL password is strong
- [ ] Database user has appropriate permissions
- [ ] Remote access configured (if needed)
- [ ] Firewall rules set (if needed)
- [ ] Backup location secured

### Application Security
- [ ] .env file permissions restricted
- [ ] Application installed in appropriate location
- [ ] Audit logging enabled
- [ ] Error logging configured

## Training

### Administrator Training
- [ ] System overview provided
- [ ] User management demonstrated
- [ ] Backup/restore procedures explained
- [ ] Database maintenance covered
- [ ] Troubleshooting guide reviewed

### Frontline Staff Training
- [ ] Login procedure demonstrated
- [ ] Case entry process practiced
- [ ] Search and filter explained
- [ ] Forms generation shown
- [ ] Conference tracking demonstrated
- [ ] Common issues addressed

### Management Training
- [ ] Dashboard interpretation explained
- [ ] SPRS reporting demonstrated
- [ ] Statistics review covered
- [ ] Data export shown
- [ ] Report printing practiced

## Documentation

### Physical Documentation
- [ ] Installation guide printed
- [ ] Quick start guide printed
- [ ] User guide printed (from Help page)
- [ ] Admin credentials documented securely
- [ ] Emergency contact information posted

### Digital Documentation
- [ ] README.md reviewed
- [ ] INSTALLATION.md accessible
- [ ] QUICKSTART.md available
- [ ] Help page bookmarked
- [ ] Support contact saved

## Backup & Recovery

### Initial Backup
- [ ] Database backup created
- [ ] Backup file tested (restore to test database)
- [ ] Backup location secured
- [ ] Backup schedule established
- [ ] Recovery procedure documented

### Scheduled Backups
- [ ] Daily backup scheduled (Windows Task Scheduler)
- [ ] Weekly backup to external drive
- [ ] Monthly backup to cloud/offsite
- [ ] Backup retention policy defined
- [ ] Restore procedure tested

## Performance & Monitoring

### Performance Check
- [ ] Application starts within 5 seconds
- [ ] Dashboard loads within 3 seconds
- [ ] Case list loads within 5 seconds
- [ ] Forms generate within 2 seconds
- [ ] Search returns results within 3 seconds
- [ ] Database queries execute quickly

### Resource Monitoring
- [ ] CPU usage normal (<30% at idle)
- [ ] Memory usage acceptable (<500MB)
- [ ] Disk space monitored
- [ ] Database size tracked
- [ ] Log files rotating properly

## Post-Deployment

### Follow-up (1 Week)
- [ ] Check for errors in logs
- [ ] Verify all features being used
- [ ] Address user questions/concerns
- [ ] Confirm backup is running
- [ ] Review performance metrics

### Follow-up (1 Month)
- [ ] Review case count accuracy
- [ ] Check SPRS report completeness
- [ ] Verify data integrity
- [ ] Optimize database if needed
- [ ] Update documentation as needed

### Follow-up (3 Months)
- [ ] Conduct user satisfaction survey
- [ ] Identify enhancement requests
- [ ] Review security compliance
- [ ] Plan system updates
- [ ] Archive old cases if needed

## Troubleshooting Reference

### Application Won't Start
1. Check Node.js installed: `node --version`
2. Check dependencies: `npm list`
3. Reinstall: `npm install`
4. Check for errors in console

### Database Connection Failed
1. Verify PostgreSQL running
2. Check .env credentials
3. Test connection: `psql -U postgres -d MWPTD_db`
4. Check firewall settings

### Login Failed
1. Verify username/password
2. Check users table in database
3. Reset password if needed
4. Check account is_active status

### Performance Issues
1. Check database size: `SELECT pg_size_pretty(pg_database_size('MWPTD_db'));`
2. Run database vacuum: `VACUUM ANALYZE;`
3. Rebuild indexes if needed
4. Archive old data

## Sign-Off

### Deployment Team
- [ ] IT Administrator: _________________ Date: _______
- [ ] Database Administrator: ___________ Date: _______
- [ ] System Tester: ___________________ Date: _______

### User Acceptance
- [ ] MWPTD Head: _____________________ Date: _______
- [ ] Lead Frontline Staff: ____________ Date: _______
- [ ] Conciliator Representative: ______ Date: _______

### Final Approval
- [ ] DMW Regional Director: ___________ Date: _______

## Notes & Comments

_Use this space to document any issues, customizations, or important information:_

---
---
---
---

## Deployment Status

**Deployment Date:** _____________  
**Version Deployed:** 1.0.0  
**Deployed By:** _________________  
**Status:** ☐ Complete ☐ Pending ☐ Issues Found

---

**MWPTD Case Management System**  
Department of Migrant Workers - CARAGA Region XIII  
© 2026 All Rights Reserved
