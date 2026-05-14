const prisma = require('../config/prisma');

module.exports = {
  list: (userId, filters = {}) => {
    const { cropId, category, from, to, page = 1, pageSize = 20 } = filters;
    const where = {
      crop: { userId },
      ...(cropId && { cropId }),
      ...(category && { category }),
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
      prisma.expense.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { crop: { select: { id: true, name: true } } },
      }),
      prisma.expense.count({ where }),
    ]);
  },
  findById: (id, userId) =>
    prisma.expense.findFirst({
      where: { id, crop: { userId } },
      include: { crop: { select: { id: true, name: true } } },
    }),
  create: (data) => prisma.expense.create({ data }),
  update: (id, data) => prisma.expense.update({ where: { id }, data }),
  delete: (id) => prisma.expense.delete({ where: { id } }),
  forCrop: (cropId) =>
    prisma.expense.findMany({ where: { cropId }, orderBy: { date: 'desc' } }),
  sumByCategory: (userId, cropId) =>
    prisma.expense.groupBy({
      by: ['category'],
      where: { crop: { userId }, ...(cropId && { cropId }) },
      _sum: { amount: true },
      _count: { _all: true },
    }),
  totalForUser: (userId) =>
    prisma.expense.aggregate({
      where: { crop: { userId } },
      _sum: { amount: true },
    }),
};
