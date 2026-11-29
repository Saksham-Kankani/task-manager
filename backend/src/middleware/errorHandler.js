// Central place where all errors end up
const AppError = require('../utils/AppError');
const config = require('../config/env');

function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Bad JSON in the request body
  if (err.type === 'entity.parse.failed') {
    err = new AppError('Invalid JSON in request body', 400);
  }

  // PostgreSQL constraint errors
  if (err.code === '23505') err = new AppError('Resource already exists', 409);
  if (err.code === '23514' || err.code === '22P02' || err.code === '22007' || err.code === '22008') {
    err = new AppError('Invalid data provided', 400);
  }

  const statusCode = err.statusCode || 500;

  if (statusCode === 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 && config.nodeEnv === 'production' ? 'Internal server error' : err.message,
    ...(err.details && { errors: err.details }),
  });
}

module.exports = { notFound, errorHandler };
