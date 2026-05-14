const router = require('express').Router();
const ctrl = require('../controllers/expense.controller');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const {
  createExpenseSchema,
  updateExpenseSchema,
  listExpensesQuery,
} = require('../validators/expense.validator');

router.use(authenticate);

router.get('/', validate(listExpensesQuery, 'query'), ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', validate(createExpenseSchema), ctrl.create);
router.patch('/:id', validate(updateExpenseSchema), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
