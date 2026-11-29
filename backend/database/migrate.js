// Creates the tables if they don't exist yet (safe to run many times)
const fs = require('fs');
const path = require('path');

async function runMigrations(pool) {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
}

module.exports = runMigrations;
