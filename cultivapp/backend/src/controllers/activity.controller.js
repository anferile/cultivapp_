const asyncHandler = require('../utils/asyncHandler');
const service = require('../services/activity.service');

exports.list = asyncHandler(async (req, res) => {
  const data = await service.list(req.user.id, req.query);
  res.json({ success: true, data });
});

exports.get = asyncHandler(async (req, res) => {
  const data = await service.getById(req.user.id, req.params.id);
  res.json({ success: true, data });
});

exports.create = asyncHandler(async (req, res) => {
  const data = await service.create(req.user.id, req.body);
  res.status(201).json({ success: true, data });
});

exports.update = asyncHandler(async (req, res) => {
  const data = await service.update(req.user.id, req.params.id, req.body);
  res.json({ success: true, data });
});

exports.remove = asyncHandler(async (req, res) => {
  const data = await service.remove(req.user.id, req.params.id);
  res.json({ success: true, data });
});
