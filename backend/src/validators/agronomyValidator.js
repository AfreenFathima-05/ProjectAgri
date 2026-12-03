const { body } = require('express-validator');

const cropValidator = [
  body('farm').isMongoId().withMessage('Valid farm ID is required'),
  body('name').trim().notEmpty().withMessage('Crop name is required'),
  body('stage').optional().isIn(['Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Ripening', 'Harvest']),
  body('cycleDays').optional().isInt({ min: 1 }),
  body('healthScore').optional().isFloat({ min: 0, max: 100 }),
  body('waterRequirementMmPerDay').optional().isFloat({ min: 0 }),
];

const irrigationEvaluateValidator = [
  body('farm').isMongoId().withMessage('Valid farm ID is required'),
  body('field').optional({ nullable: true }).isMongoId(),
  body('zone').trim().notEmpty().withMessage('zone is required'),
  body('moisture').isFloat({ min: 0, max: 100 }).withMessage('moisture must be 0–100'),
  body('temperature').optional().isFloat({ min: -20, max: 70 }),
  body('humidity').optional().isFloat({ min: 0, max: 100 }),
  body('mode').optional().isIn(['auto', 'manual']),
];

const irrigationCommandValidator = [
  body('command').isIn(['ON_SIMULATED', 'OFF']).withMessage('command must be ON_SIMULATED or OFF'),
  body('manualOverride').optional().isBoolean(),
  body('durationMin').optional().isInt({ min: 0, max: 120 }),
];

const simulatorValidator = [
  body('moisture').isFloat({ min: 0, max: 100 }).withMessage('moisture must be 0–100'),
  body('temperature').isFloat({ min: -10, max: 60 }).withMessage('temperature must be -10–60'),
  body('humidity').isFloat({ min: 0, max: 100 }).withMessage('humidity must be 0–100'),
  body('durationMin').isFloat({ min: 0, max: 180 }).withMessage('durationMin must be 0–180'),
];

const recommendationValidator = [
  body('soilType').trim().notEmpty().withMessage('soilType is required'),
  body('ph').isFloat({ min: 0, max: 14 }).withMessage('ph must be 0–14'),
  body('moisture').isFloat({ min: 0, max: 100 }).withMessage('moisture must be 0–100'),
  body('temperature').isFloat({ min: -10, max: 60 }).withMessage('temperature must be -10–60'),
  body('humidity').isFloat({ min: 0, max: 100 }).withMessage('humidity must be 0–100'),
  body('sunlightHours').isFloat({ min: 0, max: 24 }).withMessage('sunlightHours must be 0–24'),
];

const waterLogValidator = [
  body('farm').isMongoId().withMessage('Valid farm ID is required'),
  body('zone').trim().notEmpty().withMessage('zone is required'),
  body('litres').isFloat({ min: 0 }).withMessage('litres must be >= 0'),
  body('durationMin').optional().isFloat({ min: 0 }),
  body('baselineLitres').optional().isFloat({ min: 0 }),
  body('mode').optional().isIn(['Auto (Edge AI)', 'Manual Demo']),
];

const advisoryValidator = [
  body('language').optional().isIn(['en', 'ta', 'hi']),
  body('category').optional().isIn(['daily', 'irrigation', 'protection', 'seasonal', 'chat']),
  body('cropContext').optional().trim(),
  body('question').optional().trim(),
];

const notificationValidator = [
  body('title').trim().notEmpty().withMessage('title is required'),
  body('message').trim().notEmpty().withMessage('message is required'),
  body('category').optional().isIn(['alert', 'irrigation', 'edge', 'crop', 'system']),
  body('status').optional().isIn(['good', 'warning', 'critical', 'info', 'neutral']),
];

module.exports = {
  cropValidator,
  irrigationEvaluateValidator,
  irrigationCommandValidator,
  simulatorValidator,
  recommendationValidator,
  waterLogValidator,
  advisoryValidator,
  notificationValidator,
};
