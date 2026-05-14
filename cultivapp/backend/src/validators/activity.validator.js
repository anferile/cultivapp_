const { z } = require('zod');

const activityType = z.enum([
  'IRRIGATION',
  'FERTILIZATION',
  'FUMIGATION',
  'HARVEST',
  'OTHER',
]);

const createActivitySchema = z.object({
  cropId: z.string().uuid('cropId debe ser UUID'),
  type: activityType,
  date: z.coerce.date({ invalid_type_error: 'Fecha inválida' }),
  description: z.string().trim().min(1).max(500),
  cost: z.number().nonnegative().default(0),
  quantity: z.number().nonnegative().optional().nullable(),
  unit: z.string().trim().max(20).optional().nullable(),
});

const updateActivitySchema = createActivitySchema.partial();

const listActivitiesQuery = z.object({
  cropId: z.string().uuid().optional(),
  type: activityType.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = {
  createActivitySchema,
  updateActivitySchema,
  listActivitiesQuery,
};
