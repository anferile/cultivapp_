const asyncHandler = require('../utils/asyncHandler');
const service = require('../services/report.service');

exports.dashboard = asyncHandler(async (req, res) => {
  const data = await service.dashboard(req.user.id);
  res.json({ success: true, data });
});

exports.activitiesByPeriod = asyncHandler(async (req, res) => {
  const data = await service.activitiesByPeriod(req.user.id, req.query);
  res.json({ success: true, data });
});

exports.accumulatedCosts = asyncHandler(async (req, res) => {
  const data = await service.accumulatedCosts(req.user.id);
  res.json({ success: true, data });
});

exports.productivity = asyncHandler(async (req, res) => {
  const data = await service.productivity(req.user.id);
  res.json({ success: true, data });
});

exports.massBalance = asyncHandler(async (req, res) => {
  const data = await service.massBalance(req.user.id, req.params.cropId);
  res.json({ success: true, data });
});

exports.forecast = asyncHandler(async (req, res) => {
  const months = parseInt(req.query.months || '3', 10);
  const data = await service.forecast(req.user.id, { months });
  res.json({ success: true, data });
});
