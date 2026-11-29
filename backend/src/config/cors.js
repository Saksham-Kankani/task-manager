// CORS settings: which frontends are allowed to call this API
const config = require('./env');
const AppError = require('../utils/AppError');

function isAllowedOrigin(origin) {
  return config.clientUrls.includes(origin);
}

const corsOptions = {
  origin(origin, callback) {
    // Requests with no Origin header (curl, Postman, server-to-server) are allowed.
    // Browsers always send Origin on cross-origin requests, so they are still checked.
    if (!origin || isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    callback(new AppError(`CORS: origin ${origin} is not allowed`, 403));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  // We send the JWT in the Authorization header, not in cookies
  credentials: false,
  // Browsers can cache the preflight (OPTIONS) response for 10 minutes
  maxAge: 600,
  optionsSuccessStatus: 204,
};

module.exports = corsOptions;
