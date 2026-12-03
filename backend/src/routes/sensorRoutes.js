const express = require('express');
const { registerSensor, getSensors, getSensorById, updateSensor, deleteSensor } = require('../controllers/sensorController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { sensorValidator } = require('../validators/sensorValidator');

const router = express.Router();

router.use(protect);
router.route('/').get(getSensors).post(sensorValidator, validateRequest, registerSensor);
router.route('/:id').get(getSensorById).put(updateSensor).delete(deleteSensor);

module.exports = router;
