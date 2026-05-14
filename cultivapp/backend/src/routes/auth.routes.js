const router = require('express').Router();
const ctrl = require('../controllers/auth.controller');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');
const { registerSchema, loginSchema, recoverSchema } = require('../validators/auth.validator');

router.post('/register', validate(registerSchema), ctrl.register);
router.post('/login', validate(loginSchema), ctrl.login);
router.post('/recover', validate(recoverSchema), ctrl.recover);
router.get('/me', authenticate, ctrl.me);
router.patch('/me', authenticate, ctrl.updateProfile);

module.exports = router;
