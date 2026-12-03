const express = require('express');
const { createAdvisory, getAdvisories } = require('../controllers/toolsController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { advisoryValidator } = require('../validators/agronomyValidator');

const router = express.Router();

router.use(protect);
router.route('/').get(getAdvisories).post(advisoryValidator, validateRequest, createAdvisory);

module.exports = router;
