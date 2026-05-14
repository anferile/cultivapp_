const router = require('express').Router();
const ctrl = require('../controllers/supply.controller');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const { createSupplySchema, updateSupplySchema } = require('../validators/supply.validator');

router.use(authenticate);

router.get('/', ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', validate(createSupplySchema), ctrl.create);
router.patch('/:id', validate(updateSupplySchema), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
