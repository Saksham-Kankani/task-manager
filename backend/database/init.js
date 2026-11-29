// Run this once to create tables:  npm run db:init
// (server.js also runs it automatically on startup)
const pool = require('../src/config/db');
const runMigrations = require('./migrate');

async function initDatabase() {
  try {
    await runMigrations(pool);
    console.log('Database tables created successfully');
  } catch (err) {
    console.error('Failed to create tables:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDatabase();
