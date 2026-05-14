const expenseRepo = require('../repositories/expense.repository');
const cropRepo = require('../repositories/crop.repository');
const { NotFoundError, ForbiddenError } = require('../utils/errors');

async function assertCropOwner(userId, cropId) {
  const crop = await cropRepo.findById(cropId, userId);
  if (!crop) throw new ForbiddenError('El cultivo no pertenece al usuario');
}

async function list(userId, query) {
  const [items, total] = await expenseRepo.list(userId, query);
  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.ceil(total / query.pageSize),
  };
}

async function getById(userId, id) {
  const expense = await expenseRepo.findById(id, userId);
  if (!expense) throw new NotFoundError('Gasto no encontrado');
  return expense;
}

async function create(userId, data) {
  await assertCropOwner(userId, data.cropId);
  return expenseRepo.create(data);
}

async function update(userId, id, data) {
  const existing = await expenseRepo.findById(id, userId);
  if (!existing) throw new NotFoundError('Gasto no encontrado');
  if (data.cropId) await assertCropOwner(userId, data.cropId);
  return expenseRepo.update(id, data);
}

async function remove(userId, id) {
  const existing = await expenseRepo.findById(id, userId);
  if (!existing) throw new NotFoundError('Gasto no encontrado');
  await expenseRepo.delete(id);
  return { id };
}

module.exports = { list, getById, create, update, remove };
