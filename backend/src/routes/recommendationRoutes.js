const express = require('express');
const { getCropRecommendations } = require('../controllers/toolsController');
const validateRequest = require('../middleware/validate');
const { recommendationValidator } = require('../validators/agronomyValidator');

const router = express.Router();

router.post('/', recommendationValidator, validateRequest, getCropRecommendations);

module.exports = router;
