const express = require('express');
const { simulateWhatIf } = require('../controllers/toolsController');
const validateRequest = require('../middleware/validate');
const { simulatorValidator } = require('../validators/agronomyValidator');

const router = express.Router();

router.post('/what-if', simulatorValidator, validateRequest, simulateWhatIf);

module.exports = router;
