const { z } = require('zod');

const createExpenseSchema = z.object({
  cropId: z.string().uuid('cropId debe ser UUID'),
  description: z.string().trim().min(1).max(300),
  amount: z.number().positive('El monto debe ser mayor a cero'),
  category: z.string().trim().min(1).max(80),
  date: z.coerce.date({ invalid_type_error: 'Fecha inválida' }),
});

const updateExpenseSchema = createExpenseSchema.partial();

const listExpensesQuery = z.object({
  cropId: z.string().uuid().optional(),
  category: z.string().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = { createExpenseSchema, updateExpenseSchema, listExpensesQuery };
