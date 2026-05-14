const activityRepo = require('../repositories/activity.repository');
const cropRepo = require('../repositories/crop.repository');
const { NotFoundError, ForbiddenError } = require('../utils/errors');

async function assertCropOwner(userId, cropId) {
  const crop = await cropRepo.findById(cropId, userId);
  if (!crop) throw new ForbiddenError('El cultivo no pertenece al usuario');
}

async function list(userId, query) {
  const [items, total] = await activityRepo.list(userId, query);
  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.ceil(total / query.pageSize),
  };
}

async function getById(userId, id) {
  const activity = await activityRepo.findById(id, userId);
  if (!activity) throw new NotFoundError('Actividad no encontrada');
  return activity;
}

async function create(userId, data) {
  await assertCropOwner(userId, data.cropId);
  return activityRepo.create(data);
}

async function update(userId, id, data) {
  const existing = await activityRepo.findById(id, userId);
  if (!existing) throw new NotFoundError('Actividad no encontrada');
  if (data.cropId) await assertCropOwner(userId, data.cropId);
  return activityRepo.update(id, data);
}

async function remove(userId, id) {
  const existing = await activityRepo.findById(id, userId);
  if (!existing) throw new NotFoundError('Actividad no encontrada');
  await activityRepo.delete(id);
  return { id };
}

module.exports = { list, getById, create, update, remove };
