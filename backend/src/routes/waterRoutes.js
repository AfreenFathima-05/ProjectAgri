const express = require('express');
const { logWaterUsage, getWaterIntelligence } = require('../controllers/waterController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { waterLogValidator } = require('../validators/agronomyValidator');

const router = express.Router();

router.use(protect);
router.route('/').get(getWaterIntelligence).post(waterLogValidator, validateRequest, logWaterUsage);

module.exports = router;
