const { body } = require('express-validator');

const sensorValidator = [
  body('farm').isMongoId().withMessage('Valid farm ID is required'),
  body('field').optional({ nullable: true }).isMongoId().withMessage('field must be a valid ID'),
  body('name').trim().notEmpty().withMessage('Sensor name is required'),
  body('zoneName').optional().trim(),
  body('category').optional().isIn(['soil', 'temperature', 'humidity', 'light', 'camera', 'controller']),
  body('depthCm').optional().isFloat({ min: 0 }),
  body('battery').optional().isFloat({ min: 0, max: 100 }),
  body('signal').optional().isFloat({ min: 0, max: 100 }),
  body('online').optional().isBoolean(),
];

const readingValidator = [
  body('sensor').isMongoId().withMessage('Valid sensor ID is required'),
  body('moisture').isFloat({ min: 0, max: 100 }).withMessage('moisture must be between 0 and 100'),
  body('temperature').isFloat({ min: -20, max: 70 }).withMessage('temperature must be between -20 and 70'),
  body('humidity').isFloat({ min: 0, max: 100 }).withMessage('humidity must be between 0 and 100'),
  body('ph').optional().isFloat({ min: 0, max: 14 }),
  body('ec').optional().isFloat({ min: 0 }),
  body('lightLux').optional().isFloat({ min: 0 }),
  body('rainfallMm').optional().isFloat({ min: 0 }),
  body('source').optional().isIn(['sensor', 'simulated']),
];

module.exports = { sensorValidator, readingValidator };
