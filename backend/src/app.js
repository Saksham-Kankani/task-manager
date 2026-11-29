// API Gateway: the single entry point for all requests.
// Security headers, CORS, rate limiting, logging and body parsing happen here,
// then the request is forwarded to the right route.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config/env');
const corsOptions = require('./config/cors');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// On hosting platforms the app runs behind a proxy. This lets the rate limiter
// see each visitor's real IP instead of the proxy's IP.
if (config.nodeEnv === 'production') {
  app.set('trust proxy', 1);
}

app.use(helmet());
app.use(cors(corsOptions)); // also answers preflight (OPTIONS) requests
app.use(express.json({ limit: '10kb' }));

if (config.nodeEnv !== 'test') {
  app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
}

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    message: { success: false, message: 'Too many requests, please try again later' },
  })
);

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
