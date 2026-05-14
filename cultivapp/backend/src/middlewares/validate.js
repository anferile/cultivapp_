const { BadRequestError } = require('../utils/errors');

/**
 * Validates `req[source]` against a Zod schema. On success, replaces it with the parsed value.
 * Usage: validate(schema, 'body'|'query'|'params')
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.errors.map((e) => ({
      path: e.path.join('.'),
      message: e.message,
    }));
    return next(new BadRequestError('Datos inválidos', details));
  }
  req[source] = result.data;
  return next();
};

module.exports = validate;
