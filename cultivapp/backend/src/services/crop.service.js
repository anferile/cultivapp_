const cropRepo = require('../repositories/crop.repository');
const { NotFoundError } = require('../utils/errors');

async function list(userId, query = {}) {
  return cropRepo.list(userId, { includeArchived: query.includeArchived === 'true' });
}

async function listArchived(userId) {
  return cropRepo.archived(userId);
}

async function getById(userId, id) {
  const crop = await cropRepo.findById(id, userId);
  if (!crop) throw new NotFoundError('Cultivo no encontrado');
  return crop;
}

async function create(userId, data) {
  return cropRepo.create({ ...data, userId });
}

async function update(userId, id, data) {
  const exists = await cropRepo.findById(id, userId);
  if (!exists) throw new NotFoundError('Cultivo no encontrado');
  const result = await cropRepo.update(id, userId, data);
  if (result.count === 0) throw new NotFoundError('Cultivo no encontrado');
  return cropRepo.findById(id, userId);
}

async function archive(userId, id, reason) {
  const exists = await cropRepo.findById(id, userId);
  if (!exists) throw new NotFoundError('Cultivo no encontrado');
  await cropRepo.update(id, userId, {
    isArchived: true,
    archiveReason: reason,
    archivedAt: new Date(),
    status: 'HARVESTED',
  });
  return cropRepo.findById(id, userId);
}

async function remove(userId, id) {
  const exists = await cropRepo.findById(id, userId);
  if (!exists) throw new NotFoundError('Cultivo no encontrado');
  await cropRepo.delete(id, userId);
  return { id };
}

module.exports = { list, listArchived, getById, create, update, archive, remove };
