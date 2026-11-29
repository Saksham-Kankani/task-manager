// Loads environment variables from .env and checks the required ones exist
require('dotenv').config({ quiet: true });

// The database can be given either as one DATABASE_URL (used by hosting
// providers like Render) or as separate DB_* variables (local development)
const usesDatabaseUrl = Boolean(process.env.DATABASE_URL);
const required = usesDatabaseUrl
  ? ['JWT_SECRET']
  : ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

// Accepts "myapp.com" or "https://myapp.com/" and returns "https://myapp.com"
function normalizeUrl(url) {
  const trimmed = url.trim().replace(/\/$/, '');
  if (!trimmed) return '';
  return /^https?:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const ssl = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false;

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  // One or more allowed frontend URLs, separated by commas
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map(normalizeUrl)
    .filter(Boolean),
  db: usesDatabaseUrl
    ? { connectionString: process.env.DATABASE_URL, ssl }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl,
      },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
};
