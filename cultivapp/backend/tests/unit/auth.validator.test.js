const {
  registerSchema,
  loginSchema,
} = require('../../src/validators/auth.validator');

describe('auth.validator', () => {
  test('registerSchema rejects short password', () => {
    const result = registerSchema.safeParse({
      fullName: 'Juan',
      email: 'a@b.com',
      password: '123',
    });
    expect(result.success).toBe(false);
  });

  test('registerSchema accepts valid input', () => {
    const result = registerSchema.safeParse({
      fullName: 'Juan',
      email: 'a@b.com',
      password: 'StrongP4ss',
    });
    expect(result.success).toBe(true);
    expect(result.data.email).toBe('a@b.com');
  });

  test('loginSchema requires both fields', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true);
  });

  test('email is lowercased', () => {
    const r = registerSchema.safeParse({
      fullName: 'Juan',
      email: 'TEST@CULTIV.COM',
      password: 'StrongP4ss',
    });
    expect(r.success).toBe(true);
    expect(r.data.email).toBe('test@cultiv.com');
  });
});
