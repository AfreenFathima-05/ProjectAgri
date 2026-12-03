const express = require('express');
const { uploadAndScan, getScanHistory, getScanImage, deleteScan } = require('../controllers/diseaseController');
const { protect } = require('../middleware/auth');
const { uploadLeafImage } = require('../middleware/upload');

const router = express.Router();

router.use(protect);
router.post('/scan', uploadLeafImage.single('image'), uploadAndScan);
router.get('/history', getScanHistory);
router.get('/:id/image', getScanImage);
router.delete('/:id', deleteScan);

module.exports = router;
