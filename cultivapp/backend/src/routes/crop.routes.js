const router = require('express').Router();
const ctrl = require('../controllers/crop.controller');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const {
  createCropSchema,
  updateCropSchema,
  archiveCropSchema,
} = require('../validators/crop.validator');

router.use(authenticate);

router.get('/', ctrl.list);
router.get('/archived', ctrl.archived);
router.get('/:id', ctrl.get);
router.post('/', validate(createCropSchema), ctrl.create);
router.patch('/:id', validate(updateCropSchema), ctrl.update);
router.post('/:id/archive', validate(archiveCropSchema), ctrl.archive);
router.delete('/:id', ctrl.remove);

module.exports = router;
