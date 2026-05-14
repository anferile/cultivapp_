const { z } = require('zod');

const createSupplySchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(80),
  unit: z.string().trim().min(1).max(20),
  quantity: z.number().nonnegative().default(0),
  unitCost: z.number().nonnegative().default(0),
  supplier: z.string().trim().max(120).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
});

const updateSupplySchema = createSupplySchema.partial();

module.exports = { createSupplySchema, updateSupplySchema };
