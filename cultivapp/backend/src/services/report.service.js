const prisma = require('../config/prisma');
const cropRepo = require('../repositories/crop.repository');
const activityRepo = require('../repositories/activity.repository');
const expenseRepo = require('../repositories/expense.repository');
const { NotFoundError } = require('../utils/errors');

/**
 * Returns a dashboard summary for the user.
 */
async function dashboard(userId) {
  const [crops, statusCounts, activitiesTotal, expensesTotal, recentActivities, recentExpenses] =
    await Promise.all([
      cropRepo.list(userId, { includeArchived: false }),
      cropRepo.countByStatus(userId),
      prisma.activity.aggregate({ where: { crop: { userId } }, _sum: { cost: true }, _count: { _all: true } }),
      expenseRepo.totalForUser(userId),
      prisma.activity.findMany({
        where: { crop: { userId } },
        orderBy: { date: 'desc' },
        take: 5,
        include: { crop: { select: { id: true, name: true } } },
      }),
      prisma.expense.findMany({
        where: { crop: { userId } },
        orderBy: { date: 'desc' },
        take: 5,
        include: { crop: { select: { id: true, name: true } } },
      }),
    ]);

  const totalInvested =
    (activitiesTotal._sum.cost || 0) + (expensesTotal._sum.amount || 0);

  return {
    totalCrops: crops.length,
    cropsByStatus: statusCounts.map((s) => ({ status: s.status, count: s._count._all })),
    totalActivities: activitiesTotal._count._all,
    totalActivitiesCost: activitiesTotal._sum.cost || 0,
    totalExpensesCost: expensesTotal._sum.amount || 0,
    totalInvested,
    recentActivities,
    recentExpenses,
  };
}

/**
 * Activities aggregated by period.
 */
async function activitiesByPeriod(userId, { from, to, groupBy = 'month' }) {
  const where = {
    crop: { userId },
    ...(from || to
      ? { date: { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) } }
      : {}),
  };
  const activities = await prisma.activity.findMany({ where, orderBy: { date: 'asc' } });
  const buckets = {};
  for (const a of activities) {
    const d = new Date(a.date);
    const key =
      groupBy === 'day'
        ? d.toISOString().slice(0, 10)
        : groupBy === 'year'
        ? `${d.getFullYear()}`
        : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!buckets[key]) buckets[key] = { period: key, count: 0, cost: 0 };
    buckets[key].count += 1;
    buckets[key].cost += a.cost;
  }
  return Object.values(buckets);
}

/**
 * Accumulated cost (activities + expenses) per crop.
 */
async function accumulatedCosts(userId) {
  const crops = await cropRepo.list(userId, { includeArchived: true });
  const rows = [];
  for (const c of crops) {
    const [aSum, eSum] = await Promise.all([
      prisma.activity.aggregate({ where: { cropId: c.id }, _sum: { cost: true } }),
      prisma.expense.aggregate({ where: { cropId: c.id }, _sum: { amount: true } }),
    ]);
    rows.push({
      cropId: c.id,
      cropName: c.name,
      activitiesCost: aSum._sum.cost || 0,
      expensesCost: eSum._sum.amount || 0,
      total: (aSum._sum.cost || 0) + (eSum._sum.amount || 0),
    });
  }
  return rows;
}

/**
 * Basic productivity report per crop = harvested yield / cost.
 */
async function productivity(userId) {
  const crops = await cropRepo.list(userId, { includeArchived: true });
  const rows = [];
  for (const c of crops) {
    const [harvest, aSum, eSum] = await Promise.all([
      prisma.activity.aggregate({
        where: { cropId: c.id, type: 'HARVEST' },
        _sum: { quantity: true },
      }),
      prisma.activity.aggregate({ where: { cropId: c.id }, _sum: { cost: true } }),
      prisma.expense.aggregate({ where: { cropId: c.id }, _sum: { amount: true } }),
    ]);
    const yieldKg = harvest._sum.quantity || 0;
    const totalCost = (aSum._sum.cost || 0) + (eSum._sum.amount || 0);
    rows.push({
      cropId: c.id,
      cropName: c.name,
      type: c.type,
      area: c.area || 0,
      expectedYield: c.expectedYield || 0,
      actualYield: yieldKg,
      yieldPerArea: c.area ? yieldKg / c.area : 0,
      totalCost,
      costPerKg: yieldKg ? totalCost / yieldKg : 0,
      compliance: c.expectedYield ? yieldKg / c.expectedYield : null,
    });
  }
  return rows;
}

/**
 * Basic mass balance per crop: supplies-in vs harvest-out (in kg or liters).
 * Inputs are approximated from activity.quantity for fertilization/fumigation/irrigation.
 * Outputs come from HARVEST activities.
 */
async function massBalance(userId, cropId) {
  const crop = await cropRepo.findById(cropId, userId);
  if (!crop) throw new NotFoundError('Cultivo no encontrado');

  const activities = await prisma.activity.findMany({ where: { cropId } });
  let inputs = 0;
  let outputs = 0;
  const breakdown = { irrigation: 0, fertilization: 0, fumigation: 0, harvest: 0, other: 0 };
  for (const a of activities) {
    const q = a.quantity || 0;
    if (a.type === 'HARVEST') {
      outputs += q;
      breakdown.harvest += q;
    } else {
      inputs += q;
      const key = a.type.toLowerCase();
      if (breakdown[key] !== undefined) breakdown[key] += q;
      else breakdown.other += q;
    }
  }
  const balance = inputs - outputs;
  return {
    cropId,
    cropName: crop.name,
    inputs,
    outputs,
    balance,
    efficiency: inputs ? outputs / inputs : 0,
    breakdown,
  };
}

/**
 * Simple forecast: linear projection from monthly average activity cost over the
 * last 6 months, applied to the next 3 months. No ML, just a moving average.
 */
async function forecast(userId, { months = 3 } = {}) {
  const since = new Date();
  since.setMonth(since.getMonth() - 6);
  const activities = await prisma.activity.findMany({
    where: { crop: { userId }, date: { gte: since } },
  });
  const expenses = await prisma.expense.findMany({
    where: { crop: { userId }, date: { gte: since } },
  });

  const monthBuckets = {};
  const bump = (date, value) => {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthBuckets[key] = (monthBuckets[key] || 0) + value;
  };
  for (const a of activities) bump(new Date(a.date), a.cost);
  for (const e of expenses) bump(new Date(e.date), e.amount);

  const values = Object.values(monthBuckets);
  const avg = values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0;

  const today = new Date();
  const projections = [];
  for (let i = 1; i <= months; i += 1) {
    const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
    projections.push({
      period: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      forecastCost: Number(avg.toFixed(2)),
    });
  }

  return {
    method: 'moving_average',
    windowMonths: 6,
    history: Object.entries(monthBuckets)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([period, cost]) => ({ period, cost })),
    average: Number(avg.toFixed(2)),
    projections,
  };
}

module.exports = {
  dashboard,
  activitiesByPeriod,
  accumulatedCosts,
  productivity,
  massBalance,
  forecast,
};
