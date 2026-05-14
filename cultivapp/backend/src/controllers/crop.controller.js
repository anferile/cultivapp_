const asyncHandler = require('../utils/asyncHandler');
const cropService = require('../services/crop.service');

exports.list = asyncHandler(async (req, res) => {
  const data = await cropService.list(req.user.id, req.query);
  res.json({ success: true, data });
});

exports.archived = asyncHandler(async (req, res) => {
  const data = await cropService.listArchived(req.user.id);
  res.json({ success: true, data });
});

exports.get = asyncHandler(async (req, res) => {
  const data = await cropService.getById(req.user.id, req.params.id);
  res.json({ success: true, data });
});

exports.create = asyncHandler(async (req, res) => {
  const data = await cropService.create(req.user.id, req.body);
  res.status(201).json({ success: true, data });
});

exports.update = asyncHandler(async (req, res) => {
  const data = await cropService.update(req.user.id, req.params.id, req.body);
  res.json({ success: true, data });
});

exports.archive = asyncHandler(async (req, res) => {
  const data = await cropService.archive(req.user.id, req.params.id, req.body.reason);
  res.json({ success: true, data });
});

exports.remove = asyncHandler(async (req, res) => {
  const data = await cropService.remove(req.user.id, req.params.id);
  res.json({ success: true, data });
});
