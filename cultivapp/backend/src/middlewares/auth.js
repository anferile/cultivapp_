const jwt = require('jsonwebtoken');
const config = require('../config');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');

/**
 * Verifies the JWT and attaches `req.user = { id, role, email }`.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new UnauthorizedError('Token no proporcionado'));
  }
  try {
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = { id: payload.sub, role: payload.role, email: payload.email };
    return next();
  } catch (err) {
    return next(new UnauthorizedError('Token inválido o expirado'));
  }
}

/**
 * Authorize by role. Usage: authorize('ADMIN')
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new UnauthorizedError());
    if (roles.length && !roles.includes(req.user.role)) {
      return next(new ForbiddenError('No tienes permiso para esta acción'));
    }
    return next();
  };
}

module.exports = { authenticate, authorize };
