const express = require('express');
const router = express.Router();
const NotificationController = require('../Controllers/notification');

router.get('/user/:userId', NotificationController.getNotifications);
router.get('/unread-count/:userId', NotificationController.getUnreadCount);
router.post('/mark-read/:userId', NotificationController.markAsRead);

module.exports = router;
