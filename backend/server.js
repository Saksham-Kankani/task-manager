// Entry point: connects to the database, creates tables if needed, then starts the server
const app = require('./src/app');
const config = require('./src/config/env');
const pool = require('./src/config/db');
const runMigrations = require('./database/migrate');

async function start() {
  try {
    await pool.query('SELECT 1');
    console.log('Connected to PostgreSQL');
    await runMigrations(pool);
    console.log('Database tables are ready');
  } catch (err) {
    console.error('Database setup failed:', err.message);
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
}

start();
