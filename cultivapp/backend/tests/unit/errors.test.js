const {
  AppError,
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
} = require('../../src/utils/errors');

describe('errors', () => {
  test('AppError carries statusCode', () => {
    const e = new AppError('boom', 418);
    expect(e.statusCode).toBe(418);
    expect(e.message).toBe('boom');
  });

  test('subclasses set proper codes', () => {
    expect(new BadRequestError().statusCode).toBe(400);
    expect(new UnauthorizedError().statusCode).toBe(401);
    expect(new ForbiddenError().statusCode).toBe(403);
    expect(new NotFoundError().statusCode).toBe(404);
    expect(new ConflictError().statusCode).toBe(409);
  });
});
