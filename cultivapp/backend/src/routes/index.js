const router = require('express').Router();

router.get('/health', (req, res) =>
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() })
);

router.use('/auth', require('./auth.routes'));
router.use('/crops', require('./crop.routes'));
router.use('/activities', require('./activity.routes'));
router.use('/expenses', require('./expense.routes'));
router.use('/supplies', require('./supply.routes'));
router.use('/reports', require('./report.routes'));

module.exports = router;
