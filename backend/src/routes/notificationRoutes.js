const express = require('express');
const {
  createNotification,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} = require('../controllers/toolsController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { notificationValidator } = require('../validators/agronomyValidator');

const router = express.Router();

router.use(protect);
router.route('/').get(getNotifications).post(notificationValidator, validateRequest, createNotification);
router.put('/read-all', markAllNotificationsRead);
router.put('/:id/read', markNotificationRead);
router.delete('/:id', deleteNotification);

module.exports = router;
