const express = require('express');
const { createField, getFields, getFieldById, updateField, deleteField } = require('../controllers/farmController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { fieldValidator } = require('../validators/farmValidator');

const router = express.Router();

router.use(protect);
router.route('/').get(getFields).post(fieldValidator, validateRequest, createField);
router.route('/:id').get(getFieldById).put(updateField).delete(deleteField);

module.exports = router;
