const express = require('express');
const { createReading, getReadings, getLatestReadings } = require('../controllers/sensorController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { readingValidator } = require('../validators/sensorValidator');

const router = express.Router();

router.use(protect);
router.route('/').get(getReadings).post(readingValidator, validateRequest, createReading);
router.get('/latest', getLatestReadings);

module.exports = router;
