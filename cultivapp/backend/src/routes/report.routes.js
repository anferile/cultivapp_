const router = require('express').Router();
const ctrl = require('../controllers/report.controller');
const { authenticate } = require('../middlewares/auth');

router.use(authenticate);

router.get('/dashboard', ctrl.dashboard);
router.get('/activities-by-period', ctrl.activitiesByPeriod);
router.get('/accumulated-costs', ctrl.accumulatedCosts);
router.get('/productivity', ctrl.productivity);
router.get('/mass-balance/:cropId', ctrl.massBalance);
router.get('/forecast', ctrl.forecast);

module.exports = router;
