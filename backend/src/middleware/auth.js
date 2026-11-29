// Checks the JWT token and attaches the logged-in user to req.user
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const AppError = require('../utils/AppError');

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Authentication required', 401));
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401));
  }
}

module.exports = authenticate;
