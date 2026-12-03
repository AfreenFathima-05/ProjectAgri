const express = require('express');
const { register, login, googleAuth, getMe, updateMe, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const {
  registerValidator,
  loginValidator,
  googleAuthValidator,
  updateProfileValidator,
  changePasswordValidator,
} = require('../validators/authValidator');

const router = express.Router();

router.post('/register', registerValidator, validateRequest, register);
router.post('/login', loginValidator, validateRequest, login);
router.post('/google', googleAuthValidator, validateRequest, googleAuth);
router.get('/me', protect, getMe);
router.put('/me', protect, updateProfileValidator, validateRequest, updateMe);
router.put('/password', protect, changePasswordValidator, validateRequest, changePassword);

module.exports = router;
