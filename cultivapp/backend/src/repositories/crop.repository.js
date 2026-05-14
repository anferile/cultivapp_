const prisma = require('../config/prisma');

module.exports = {
  list: (userId, { includeArchived = false } = {}) =>
    prisma.crop.findMany({
      where: { userId, ...(includeArchived ? {} : { isArchived: false }) },
      orderBy: { createdAt: 'desc' },
    }),
  archived: (userId) =>
    prisma.crop.findMany({
      where: { userId, isArchived: true },
      orderBy: { archivedAt: 'desc' },
    }),
  findById: (id, userId) =>
    prisma.crop.findFirst({ where: { id, userId } }),
  create: (data) => prisma.crop.create({ data }),
  update: (id, userId, data) =>
    prisma.crop.updateMany({ where: { id, userId }, data }),
  delete: (id, userId) =>
    prisma.crop.deleteMany({ where: { id, userId } }),
  countByStatus: (userId) =>
    prisma.crop.groupBy({
      by: ['status'],
      where: { userId, isArchived: false },
      _count: { _all: true },
    }),
};
