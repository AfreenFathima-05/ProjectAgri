const express = require('express');
const { getMe, updateMe, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { updateProfileValidator, changePasswordValidator } = require('../validators/authValidator');

const router = express.Router();

router.use(protect);
router.get('/profile', getMe);
router.put('/profile', updateProfileValidator, validateRequest, updateMe);
router.put('/change-password', changePasswordValidator, validateRequest, changePassword);

module.exports = router;
