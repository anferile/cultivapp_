const { z } = require('zod');

const cropStatus = z.enum(['ACTIVE', 'GROWING', 'HARVESTED', 'CANCELLED']);

const createCropSchema = z.object({
  name: z.string().trim().min(1, 'Nombre requerido').max(120),
  type: z.string().trim().min(1, 'Tipo requerido').max(80),
  location: z.string().trim().min(1, 'Ubicación requerida').max(200),
  sowingDate: z.coerce.date({ invalid_type_error: 'Fecha de siembra inválida' }),
  expectedYield: z.number().nonnegative().optional().nullable(),
  area: z.number().positive().optional().nullable(),
  status: cropStatus.optional(),
});

const updateCropSchema = createCropSchema.partial().extend({
  isArchived: z.boolean().optional(),
  archiveReason: z.string().max(300).optional().nullable(),
});

const archiveCropSchema = z.object({
  reason: z.string().trim().min(1, 'Motivo requerido').max(300),
});

module.exports = { createCropSchema, updateCropSchema, archiveCropSchema };
