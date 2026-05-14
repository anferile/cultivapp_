const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      details: err.details,
    });
  }

  // Prisma known errors
  if (err.code === 'P2002') {
    return res.status(409).json({
      success: false,
      error: 'Ya existe un registro con esos datos únicos',
    });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ success: false, error: 'Recurso no encontrado' });
  }

  logger.error('Unhandled error: %s', err.stack || err.message);
  return res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({ success: false, error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

module.exports = { errorHandler, notFoundHandler };
