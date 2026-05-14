const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const config = require('./config');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

const app = express();

// Security & logging
app.use(helmet());
app.use(
  cors({
    origin: config.cors.origins.includes('*') ? true : config.cors.origins,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
if (config.env !== 'test') {
  app.use(morgan(config.env === 'production' ? 'combined' : 'dev'));
}

// Rate limit for everything under /api
app.use(
  config.apiPrefix,
  rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// API routes
app.use(config.apiPrefix, routes);

// Root info
app.get('/', (req, res) =>
  res.json({
    name: 'CultivApp API',
    version: '1.0.0',
    docs: `${config.apiPrefix}/health`,
  })
);

// 404 + central error handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
