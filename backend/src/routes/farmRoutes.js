const express = require('express');
const { createFarm, getFarms, getFarmById, updateFarm, deleteFarm } = require('../controllers/farmController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { farmValidator } = require('../validators/farmValidator');

const router = express.Router();

router.use(protect);
router.route('/').get(getFarms).post(farmValidator, validateRequest, createFarm);
router.route('/:id').get(getFarmById).put(farmValidator, validateRequest, updateFarm).delete(deleteFarm);

module.exports = router;
