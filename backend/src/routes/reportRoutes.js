const express = require('express');
const {
  getSummaryReport,
  getSoilReport,
  getIrrigationReport,
  getWaterReport,
  exportCsvReport,
} = require('../controllers/reportsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/summary', getSummaryReport);
router.get('/soil', getSoilReport);
router.get('/irrigation', getIrrigationReport);
router.get('/water', getWaterReport);
router.get('/export', exportCsvReport);

module.exports = router;
