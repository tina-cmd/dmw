# MWPTD Case Management System

A professional government system for the Migrant Workers Protection Division (MWPTD) to manage cases, legal assistance, conciliation, and reporting for overseas Filipino workers.

## Features

- **Client Intake & Case Management**: Track all migrant worker cases from initial contact to resolution
- **Legal Assistance Documentation**: Generate LAD forms and track legal assistance provided
- **Pre/Post Employment Complaints**: Handle both pre and post-employment cases with dedicated forms
- **ADR Conference Management**: Schedule and track mediation conferences
- **SENA Integration**: Single Entry Approach form generation and tracking
- **Performance Reporting**: SPRS monthly and annual statistics and reports
- **Database Integration**: PostgreSQL database for reliable data storage

## System Requirements

- Windows 10 or higher
- Node.js 18.x or higher
- PostgreSQL 12.x or higher

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure database:
   - Create PostgreSQL database named `MWPTD_db`
   - Update `.env` file with your database credentials

3. Initialize database schema:
```bash
npm run init-db
```

4. Start the application:
```bash
npm start
```

## Development

Run in development mode:
```bash
npm run dev
```

## Building

Build for Windows:
```bash
npm run build:win
```

## Database Configuration

Configure your PostgreSQL connection in `.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=MWPTD_db
DB_USER=postgres
DB_PASSWORD=your_password
```

## User Guide

### Frontline Staff

1. **Case Intake**: Use the ENTRY form to record new cases
2. **Form Generation**: System auto-generates appropriate forms based on case type
3. **Conference Scheduling**: Track ADR conferences and outcomes
4. **Settlement Recording**: Document final dispositions and settlements

### Administrators

1. **Reporting**: Access SPRS reports for monthly statistics
2. **User Management**: Manage staff accounts and permissions
3. **Data Export**: Export case data for external reporting

## Support

For technical support, contact the MWPTD IT Division.

## License

Copyright © 2026 Department of Migrant Workers - CARAGA Region XIII
