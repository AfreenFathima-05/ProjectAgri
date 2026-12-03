const express = require('express');
const {
  evaluateAndCreateDecision,
  getIrrigationDecisions,
  sendSimulatedCommand,
  updateSchedule,
} = require('../controllers/irrigationController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { irrigationEvaluateValidator, irrigationCommandValidator } = require('../validators/agronomyValidator');

const router = express.Router();

router.use(protect);
router.get('/', getIrrigationDecisions);
router.post('/evaluate', irrigationEvaluateValidator, validateRequest, evaluateAndCreateDecision);
router.post('/:id/command', irrigationCommandValidator, validateRequest, sendSimulatedCommand);
router.put('/:id/schedule', updateSchedule);

module.exports = router;
