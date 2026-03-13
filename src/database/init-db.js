const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

async function initializeDatabase() {
  console.log('🚀 Initializing MWPTD Database...\n');

  const dbName = process.env.DB_NAME || 'MWPTD_db';

  // Step 1: Connect to the default 'postgres' database to create our DB
  const adminPool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: 'postgres',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    console.log(`📦 Checking if database "${dbName}" exists...`);
    const checkDb = await adminPool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]
    );

    if (checkDb.rows.length === 0) {
      console.log(`  Creating database "${dbName}"...`);
      await adminPool.query(`CREATE DATABASE "${dbName}"`);
      console.log(`✓ Database "${dbName}" created successfully\n`);
    } else {
      console.log(`✓ Database "${dbName}" already exists\n`);
    }
  } catch (error) {
    console.error('❌ Failed to create database:', error.message);
    await adminPool.end();
    process.exit(1);
  }

  await adminPool.end();

  // Step 2: Connect to the target database and apply the schema
  const appPool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: dbName,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Execute schema
    console.log('📝 Creating tables and indexes...');
    await appPool.query(schema);
    console.log('✓ Database schema created successfully\n');

    // Verify tables
    const result = await appPool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log('✓ Tables created:');
    result.rows.forEach(row => {
      console.log(`  - ${row.table_name}`);
    });

    console.log('\n✅ Database initialization complete!');
    console.log('\n📌 Default admin credentials:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   ⚠️  Please change the password after first login\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await appPool.end();
  }
}

// Run initialization
initializeDatabase();

