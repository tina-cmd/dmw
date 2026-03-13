# MWPTD System - Project Summary

## Overview
The **MWPTD (Migrant Workers Protection Division) Case Management System** is a comprehensive desktop application built with Electron.js and PostgreSQL, designed to streamline case management, legal assistance tracking, ADR (Alternative Dispute Resolution) coordination, and performance reporting for the Department of Migrant Workers - CARAGA Region XIII.

## Technology Stack

### Frontend
- **Electron.js** - Cross-platform desktop application framework
- **HTML5/CSS3** - Modern, responsive user interface
- **Vanilla JavaScript** - No framework dependencies, lightweight and fast

### Backend
- **Node.js** - JavaScript runtime
- **PostgreSQL** - Robust relational database
- **IPC (Inter-Process Communication)** - Secure main/renderer communication

### Key Libraries
- `pg` - PostgreSQL client for Node.js
- `dotenv` - Environment configuration management
- `electron-store` - Persistent local storage

## Architecture

```
MWPTD System
│
├── Main Process (src/main.js)
│   ├── Window Management
│   ├── Menu System
│   └── IPC Handler Registration
│
├── IPC Handlers (src/ipc/)
│   ├── case-handlers.js - Case CRUD operations
│   ├── form-handlers.js - Form generation & management
│   ├── report-handlers.js - Statistics & SPRS reporting
│   └── auth-handlers.js - Authentication & user management
│
├── Database Layer (src/database/)
│   ├── db.js - Database connection pool
│   ├── schema.sql - Complete database schema
│   └── init-db.js - Database initialization script
│
├── Models (src/models/)
│   ├── CaseModel.js - Case entity & business logic
│   └── FormModel.js - Forms entity & business logic
│
└── Renderer (src/renderer/)
    ├── pages/ - HTML pages for each view
    │   ├── login.html - Authentication
    │   ├── dashboard.html - Main overview
    │   ├── entry-form.html - Case intake
    │   ├── cases-list.html - Case browsing
    │   ├── sprs-report.html - Performance reporting
    │   ├── statistics.html - Analytics
    │   └── help.html - User documentation
    └── styles/
        └── main.css - Global styles
```

## Database Schema

### Core Tables
1. **entry_cases** - Main case registry
2. **lad_forms** - Legal Assistance Data forms
3. **complaint_forms** - Pre/Post employment complaints
4. **sena_forms** - Single Entry Approach forms
5. **mediation_forms** - POEA mediation tracking
6. **sprs_reports** - Statistical performance data
7. **users** - System users & authentication
8. **audit_logs** - System activity tracking

### Key Features
- Automatic timestamp management
- Referential integrity with foreign keys
- Indexed columns for query performance
- Views for common reporting queries
- Triggers for audit trail

## Core Features

### 1. Case Management
- **New Case Entry** - Comprehensive intake form with auto-generated IDs
- **Case Listing** - Searchable, filterable table with pagination
- **Case Details** - Full case information display
- **Case Updates** - Edit and update case information
- **Conference Tracking** - Schedule and track up to 3 ADR conferences

### 2. Forms Generation
- **LAD Forms** - Legal Assistance Data documentation
- **Pre-Employment Forms** - Pre-deployment complaint forms
- **Post-Employment Forms** - Post-deployment complaint forms
- **SENA Forms** - Complete Single Entry Approach forms
- **Mediation Forms** - POEA conciliation tracking

### 3. Reporting & Analytics
- **Dashboard Statistics** - Real-time case counts and trends
- **SPRS Reports** - Monthly sex-disaggregated performance data
- **Statistical Analysis** - Charts and breakdowns by type, gender, disposition
- **Data Export** - CSV export for external analysis

### 4. User Management
- **Authentication** - Secure login system
- **Role-Based Access** - Admin, frontline, conciliator, viewer roles
- **User Creation** - Admin can create and manage user accounts
- **Password Management** - Change password functionality
- **Audit Trail** - Log all user actions

### 5. User Experience
- **Responsive Design** - Works on various screen sizes
- **Keyboard Shortcuts** - Quick navigation (Ctrl+N, Ctrl+R, etc.)
- **Auto-Save** - Prevents data loss
- **Print Support** - Print-friendly layouts for all forms and reports
- **Search & Filter** - Fast case lookup with multiple criteria

## Security Features

- ✅ Password hashing (SHA-256, upgradable to bcrypt)
- ✅ SQL injection prevention (parameterized queries)
- ✅ Session management
- ✅ Role-based access control
- ✅ Audit logging
- ✅ Database connection pooling
- ✅ Environment variable configuration

## Installation Requirements

### System Requirements
- **OS:** Windows 10/11 (64-bit)
- **RAM:** 4GB minimum, 8GB recommended
- **Storage:** 10GB available space
- **Database:** PostgreSQL 12 or higher
- **Runtime:** Node.js 18 or higher

### Installation Steps
1. Install Node.js and PostgreSQL
2. Extract system files
3. Run `npm install`
4. Configure `.env` file
5. Create database
6. Run `npm run init-db`
7. Start with `npm start`

See [INSTALLATION.md](INSTALLATION.md) for detailed instructions.

## Quick Start

```powershell
# Install dependencies
npm install

# Initialize database
npm run init-db

# Start application
npm start

# Development mode (with DevTools)
npm run dev

# Build executable
npm run build:win
```

**Default Credentials:**
- Username: `admin`
- Password: `admin123`

## File Structure

```
MWPTD System/
├── src/
│   ├── main.js                    # Electron main process
│   ├── database/
│   │   ├── db.js                  # Database connection
│   │   ├── schema.sql             # Database schema
│   │   └── init-db.js             # Initialization script
│   ├── models/
│   │   ├── CaseModel.js           # Case data model
│   │   └── FormModel.js           # Forms data model
│   ├── ipc/
│   │   ├── case-handlers.js       # Case IPC handlers
│   │   ├── form-handlers.js       # Form IPC handlers
│   │   ├── report-handlers.js     # Report IPC handlers
│   │   └── auth-handlers.js       # Auth IPC handlers
│   └── renderer/
│       ├── pages/                 # HTML pages
│       │   ├── login.html
│       │   ├── dashboard.html
│       │   ├── entry-form.html
│       │   ├── cases-list.html
│       │   ├── sprs-report.html
│       │   ├── statistics.html
│       │   └── help.html
│       └── styles/
│           └── main.css           # Global styles
├── assets/
│   └── README.md                  # Icon guidelines
├── node_modules/                  # Dependencies (auto-generated)
├── package.json                   # Project configuration
├── .env                           # Environment variables
├── .gitignore                     # Git ignore rules
├── README.md                      # Main documentation
├── INSTALLATION.md                # Installation guide
├── QUICKSTART.md                  # Quick start guide
└── PROJECT_SUMMARY.md             # This file
```

## Development Notes

### Adding New Features

1. **New Page:**
   - Create HTML in `src/renderer/pages/`
   - Add menu item in `src/main.js`
   - Follow existing patterns

2. **New Database Table:**
   - Add CREATE TABLE to `src/database/schema.sql`
   - Create model in `src/models/`
   - Add IPC handlers in `src/ipc/`

3. **New Report:**
   - Create query in report handlers
   - Add page in renderer
   - Implement print functionality

### Best Practices

- ✅ Use parameterized queries (SQL injection prevention)
- ✅ Validate all user inputs
- ✅ Log errors with context
- ✅ Handle database connection failures
- ✅ Provide user feedback on all actions
- ✅ Test on target hardware before deployment

## Testing Checklist

Before deployment, verify:

- [ ] Database connection works
- [ ] Login authentication functions
- [ ] Case creation saves correctly
- [ ] Case list loads and filters work
- [ ] Forms generate with correct data
- [ ] SPRS report saves and loads
- [ ] Statistics calculate correctly
- [ ] CSV export works
- [ ] Print layouts are correct
- [ ] All menu items work
- [ ] Keyboard shortcuts function
- [ ] Database backup procedures work

## Maintenance

### Regular Tasks
- **Daily:** Monitor system performance
- **Weekly:** Database backup
- **Monthly:** Review SPRS reports accuracy
- **Quarterly:** Database optimization
- **Annually:** System update and review

### Backup Procedure
```powershell
# Create backup
pg_dump -U postgres MWPTD_db > backup_$(Get-Date -Format "yyyyMMdd").sql

# Restore backup
psql -U postgres MWPTD_db < backup_file.sql
```

## Future Enhancements

Potential improvements:
1. **Real-time collaboration** - Multiple users editing simultaneously
2. **Cloud sync** - Automatic cloud backup
3. **Mobile app** - iOS/Android companion app
4. **Email integration** - Send NOCs directly from system
5. **Document scanning** - OCR for paper forms
6. **Advanced analytics** - Predictive settlement models
7. **API integration** - Connect with POEA/DMW central systems
8. **Workflow automation** - Auto-assign conciliators
9. **SMS notifications** - Alert clients of conference dates
10. **Multi-language** - Tagalog interface option

## Support & Contact

**Department of Migrant Workers**  
CARAGA Region XIII

- **Email:** mwptd.caraga@dmw.gov.ph
- **Phone:** (085) 123-4567
- **Address:** DMW CARAGA Regional Office

## Version History

**Version 1.0.0** (March 2026)
- Initial release
- Complete case management system
- SPRS reporting
- Forms generation
- User authentication
- Statistics and analytics

## License

Copyright © 2026 Department of Migrant Workers - CARAGA Region XIII  
All Rights Reserved

This software is proprietary and confidential. Unauthorized copying, distribution, or use is strictly prohibited.

---

**Built with ❤️ for the Migrant Workers of CARAGA Region XIII**
