const { body } = require('express-validator');

const farmValidator = [
  body('name').trim().notEmpty().withMessage('Farm name is required').isLength({ max: 100 }),
  body('location').trim().notEmpty().withMessage('Location is required').isLength({ max: 120 }),
  body('areaHa').isFloat({ min: 0.01 }).withMessage('areaHa must be a positive number'),
  body('primaryCrop').optional().trim().isLength({ max: 80 }),
  body('soilType').optional().isIn(['Loam', 'Sandy Loam', 'Clay Loam', 'Red Soil', 'Black Soil']),
  body('irrigationType').optional().isIn(['Drip', 'Sprinkler', 'Surface', 'Mixed']),
];

const fieldValidator = [
  body('farm').isMongoId().withMessage('Valid farm ID is required'),
  body('name').trim().notEmpty().withMessage('Field/zone name is required'),
  body('areaM2').isFloat({ min: 1 }).withMessage('areaM2 must be at least 1'),
  body('crop').optional().trim().isLength({ max: 80 }),
  body('moisture').optional().isFloat({ min: 0, max: 100 }),
  body('temperature').optional().isFloat({ min: -20, max: 70 }),
  body('ph').optional().isFloat({ min: 0, max: 14 }),
  body('ec').optional().isFloat({ min: 0 }),
];

module.exports = { farmValidator, fieldValidator };
