const prisma = require('../config/prisma');

module.exports = {
  list: (userId, filters = {}) => {
    const { cropId, type, from, to, page = 1, pageSize = 20 } = filters;
    const where = {
      crop: { userId },
      ...(cropId && { cropId }),
      ...(type && { type }),
      ...(from || to
        ? {
            date: {
              ...(from && { gte: from }),
              ...(to && { lte: to }),
            },
          }
        : {}),
    };
    return prisma.$transaction([
      prisma.activity.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { crop: { select: { id: true, name: true, type: true } } },
      }),
      prisma.activity.count({ where }),
    ]);
  },
  findById: (id, userId) =>
    prisma.activity.findFirst({
      where: { id, crop: { userId } },
      include: { crop: { select: { id: true, name: true } } },
    }),
  create: (data) => prisma.activity.create({ data }),
  update: (id, data) => prisma.activity.update({ where: { id }, data }),
  delete: (id) => prisma.activity.delete({ where: { id } }),
  forCrop: (cropId) =>
    prisma.activity.findMany({ where: { cropId }, orderBy: { date: 'desc' } }),
  sumByType: (userId, cropId) =>
    prisma.activity.groupBy({
      by: ['type'],
      where: { crop: { userId }, ...(cropId && { cropId }) },
      _sum: { cost: true, quantity: true },
      _count: { _all: true },
    }),
};
