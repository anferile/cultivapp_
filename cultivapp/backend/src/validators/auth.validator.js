const { z } = require('zod');

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Nombre demasiado corto').max(120),
  email: z.string().trim().email('Email inválido').toLowerCase(),
  contact: z.string().trim().max(40).optional().nullable(),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(100),
});

const loginSchema = z.object({
  email: z.string().trim().email('Email inválido').toLowerCase(),
  password: z.string().min(1, 'Contraseña requerida'),
});

const recoverSchema = z.object({
  email: z.string().trim().email('Email inválido').toLowerCase(),
});

module.exports = { registerSchema, loginSchema, recoverSchema };
