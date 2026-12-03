const express = require('express');
const { createCrop, getCrops, getCropById, updateCrop, deleteCrop } = require('../controllers/cropController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { cropValidator } = require('../validators/agronomyValidator');

const router = express.Router();

router.use(protect);
router.route('/').get(getCrops).post(cropValidator, validateRequest, createCrop);
router.route('/:id').get(getCropById).put(updateCrop).delete(deleteCrop);

module.exports = router;
