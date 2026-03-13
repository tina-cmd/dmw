# MWPTD System - Installation & Setup Guide

## Prerequisites

Before installing the MWPTD System, ensure you have the following installed:

### 1. Node.js (v18.x or higher)
Download and install from: https://nodejs.org/

To verify installation:
```bash
node --version
npm --version
```

### 2. PostgreSQL (v12.x or higher)
Download and install from: https://www.postgresql.org/download/windows/

During installation:
- Remember the password you set for the `postgres` user
- Use default port: 5432
- Install pgAdmin 4 (GUI tool for database management)

## Installation Steps

### Step 1: Extract the System Files

1. Extract the MWPTD System folder to a location on your computer
   - Recommended: `C:\MWPTD-System`
2. Open the folder in File Explorer

### Step 2: Install Dependencies

1. Open PowerShell or Command Prompt as Administrator
2. Navigate to the system folder:
   ```powershell
   cd C:\Users\tinao\OneDrive\Desktop\PROTECTION
   ```

3. Install Node.js dependencies:
   ```powershell
   npm install
   ```

   This will install:
   - Electron (desktop framework)
   - PostgreSQL driver (pg)
   - Environment variables handler (dotenv)
   - Electron storage

   **Note:** Installation may take 3-5 minutes depending on your internet connection.

### Step 3: Configure Database Connection

1. Open the `.env` file in the system folder using Notepad or any text editor

2. Update the database credentials:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=MWPTD_db
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password
   ```

   Replace `your_postgres_password` with the password you set during PostgreSQL installation.

3. Save the file

### Step 4: Create the Database

1. Open pgAdmin 4 (installed with PostgreSQL)

2. Right-click on "Databases" → "Create" → "Database"

3. Enter database details:
   - **Database name:** MWPTD_db
   - **Owner:** postgres
   - Click "Save"

### Step 5: Initialize Database Schema

1. In PowerShell/Command Prompt (in the system folder), run:
   ```powershell
   npm run init-db
   ```

2. You should see:
   ```
   ✓ Database connected successfully
   ✓ Database schema created successfully
   ✓ Tables created: [list of tables]
   ✅ Database initialization complete!
   ```

3. **Default admin credentials will be displayed:**
   - Username: `admin`
   - Password: `admin123`
   - ⚠️ Change this password after first login!

### Step 6: Start the Application

1. Run the system:
   ```powershell
   npm start
   ```

2. The MWPTD System window will open automatically

3. Login with the default credentials:
   - Username: `admin`
   - Password: `admin123`

## Post-Installation Configuration

### 1. Change Default Password

**IMPORTANT:** Change the default admin password immediately after first login.

1. Login as admin
2. Go to Settings → Change Password
3. Enter new secure password
4. Save changes

### 2. Create User Accounts

For a multi-user environment:

1. Login as admin
2. Go to Settings → User Management
3. Click "Add New User"
4. Fill in user details:
   - Username
   - Full Name
   - Email
   - Role (frontline, conciliator, viewer)
   - Initial password
5. Save user

### 3. Verify System Components

Test the following:

✅ **Case Entry**
- Create a test case
- Verify it appears in "All Cases"
- Check search functionality

✅ **Forms Generation**
- Open a case
- Generate LAD form
- Verify form data is correct

✅ **SPRS Report**
- Open SPRS Report
- Enter test data
- Save and reload to verify

✅ **Data Export**
- Go to All Cases
- Click "Export to CSV"
- Verify CSV file downloads

## Troubleshooting

### Database Connection Failed

**Error:** "Database connection error"

**Solution:**
1. Verify PostgreSQL service is running:
   - Press Win+R, type `services.msc`
   - Find "postgresql-x64-[version]"
   - Ensure status is "Running"

2. Check credentials in `.env` file
3. Verify database `MWPTD_db` exists in pgAdmin

### npm install fails

**Error:** Module installation errors

**Solution:**
1. Run PowerShell as Administrator
2. Clear npm cache:
   ```powershell
   npm cache clean --force
   ```
3. Delete `node_modules` folder and `package-lock.json`
4. Run `npm install` again

### System won't start

**Error:** Application crashes or won't open

**Solution:**
1. Check if Node.js and npm are installed correctly
2. Verify all dependencies installed: `npm list`
3. Check for errors in the console
4. Reinstall dependencies: `npm install`

### Cannot create database

**Error:** Permission denied or database exists

**Solution:**
1. Login to PostgreSQL as superuser:
   ```powershell
   psql -U postgres
   ```
2. Drop existing database if needed:
   ```sql
   DROP DATABASE IF EXISTS MWPTD_db;
   CREATE DATABASE MWPTD_db;
   ```
3. Exit psql: `\q`
4. Run `npm run init-db` again

## Development Mode

To run in development mode with DevTools:

```powershell
npm run dev
```

This opens Chrome DevTools for debugging and testing.

## Building Executable

To create a standalone .exe installer:

```powershell
npm run build:win
```

The installer will be created in the `dist` folder.

## Backup & Maintenance

### Database Backup

**Method 1: Using pgAdmin**
1. Open pgAdmin
2. Right-click on `MWPTD_db`
3. Select "Backup..."
4. Choose file location
5. Click "Backup"

**Method 2: Using Command Line**
```powershell
pg_dump -U postgres MWPTD_db > backup_MWPTD_$(Get-Date -Format "yyyyMMdd").sql
```

### Database Restore

```powershell
psql -U postgres MWPTD_db < backup_file.sql
```

### Regular Maintenance

1. **Weekly:** Backup database
2. **Monthly:** Review and archive old cases
3. **Quarterly:** Update SPRS reports
4. **Annually:** System update and maintenance

## System Requirements

### Minimum
- Windows 10 (64-bit)
- Intel Core i3 or equivalent
- 4 GB RAM
- 10 GB free disk space
- PostgreSQL 12+
- Node.js 18+

### Recommended
- Windows 10/11 (64-bit)
- Intel Core i5 or equivalent
- 8 GB RAM
- 20 GB free disk space
- PostgreSQL 14+
- Node.js 20+
- SSD storage

## Network Setup (Optional)

For multi-computer setup:

1. Install PostgreSQL on a central server
2. Configure PostgreSQL to accept remote connections:
   - Edit `postgresql.conf`: Set `listen_addresses = '*'`
   - Edit `pg_hba.conf`: Add client IP addresses
3. Update `.env` on client computers with server IP:
   ```
   DB_HOST=192.168.1.100
   ```
4. Ensure firewall allows PostgreSQL port 5432

## Support & Contact

For installation assistance:

- **Email:** mwptd.caraga@dmw.gov.ph
- **Phone:** (085) 123-4567
- **Office Hours:** Monday-Friday, 8:00 AM - 5:00 PM

---

**Version:** 1.0.0  
**Last Updated:** March 4, 2026  
**Department of Migrant Workers - CARAGA Region XIII**
