// PostgreSQL connection pool (shared by all repositories)
const { Pool, types } = require('pg');
const config = require('./env');

// Return DATE columns as plain 'YYYY-MM-DD' strings (avoids timezone shifts)
const DATE_OID = 1082;
types.setTypeParser(DATE_OID, (value) => value);

const pool = new Pool(config.db);

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error:', err.message);
});

module.exports = pool;
