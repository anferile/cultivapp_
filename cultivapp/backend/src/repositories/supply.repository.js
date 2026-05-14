const prisma = require('../config/prisma');

module.exports = {
  list: (userId) =>
    prisma.supply.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
  findById: (id, userId) =>
    prisma.supply.findFirst({ where: { id, userId } }),
  create: (data) => prisma.supply.create({ data }),
  update: (id, userId, data) =>
    prisma.supply.updateMany({ where: { id, userId }, data }),
  delete: (id, userId) =>
    prisma.supply.deleteMany({ where: { id, userId } }),
};
