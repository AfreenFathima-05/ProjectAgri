const { body } = require('express-validator');

const registerValidator = [
  body('farmerName').trim().notEmpty().withMessage('farmerName is required').isLength({ max: 80 }),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('farmName').optional().trim().isLength({ max: 100 }),
  body('farmLocation').optional().trim().isLength({ max: 120 }),
  body('farmAreaHa').optional().isFloat({ min: 0.01 }),
  body('language').optional().isIn(['en', 'ta', 'hi']),
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const updateProfileValidator = [
  body('farmerName').optional().trim().notEmpty().isLength({ max: 80 }),
  body('farmName').optional().trim().notEmpty().isLength({ max: 100 }),
  body('farmLocation').optional().trim().isLength({ max: 120 }),
  body('farmAreaHa').optional().isFloat({ min: 0.01 }),
  body('primaryCrop').optional().trim().isLength({ max: 80 }),
  body('language').optional().isIn(['en', 'ta', 'hi']),
  body('enable3D').optional().isBoolean(),
  body('moistureMin').optional().isFloat({ min: 0, max: 100 }),
  body('moistureMax').optional().isFloat({ min: 0, max: 100 }),
];

const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('currentPassword is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('newPassword must be at least 6 characters'),
];

const googleAuthValidator = [
  body('idToken').optional().isString(),
  body('email').optional().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('farmerName').optional().trim().isLength({ max: 80 }),
];

module.exports = {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator,
  googleAuthValidator,
};
