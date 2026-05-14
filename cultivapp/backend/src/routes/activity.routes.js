const router = require('express').Router();
const ctrl = require('../controllers/activity.controller');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const {
  createActivitySchema,
  updateActivitySchema,
  listActivitiesQuery,
} = require('../validators/activity.validator');

router.use(authenticate);

router.get('/', validate(listActivitiesQuery, 'query'), ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', validate(createActivitySchema), ctrl.create);
router.patch('/:id', validate(updateActivitySchema), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
