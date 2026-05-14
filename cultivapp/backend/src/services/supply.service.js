const supplyRepo = require('../repositories/supply.repository');
const { NotFoundError } = require('../utils/errors');

async function list(userId) {
  return supplyRepo.list(userId);
}

async function getById(userId, id) {
  const s = await supplyRepo.findById(id, userId);
  if (!s) throw new NotFoundError('Insumo no encontrado');
  return s;
}

async function create(userId, data) {
  return supplyRepo.create({ ...data, userId });
}

async function update(userId, id, data) {
  const result = await supplyRepo.update(id, userId, data);
  if (result.count === 0) throw new NotFoundError('Insumo no encontrado');
  return supplyRepo.findById(id, userId);
}

async function remove(userId, id) {
  const result = await supplyRepo.delete(id, userId);
  if (result.count === 0) throw new NotFoundError('Insumo no encontrado');
  return { id };
}

module.exports = { list, getById, create, update, remove };
