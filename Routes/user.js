const express = require('express');
const router = express.Router();
const UserController = require('../Controllers/user');

router.post("/signUp",UserController.signUp)
router.post('/login',UserController.signIn);
router.post('/logout',UserController.logout);
router.get('/user/:id',UserController.getUserById);
router.get('/@:userName', UserController.getUserByUserName);
router.delete('/delete-account/:id', UserController.deleteAccount);

// Profile image upload route
router.post('/upload-profile', UserController.uploadProfileImageMiddleware, UserController.uploadProfileImage);

// Subscribe route
router.post('/subscribe/:channelId', UserController.subscribeUser);

// History management routes
router.post('/clear-history', UserController.clearHistory);
router.post('/remove-from-history', UserController.removeFromHistory);

// Watch later routes
router.post('/toggle-watch-later', UserController.toggleWatchLater);
router.get('/watch-later/:userId', UserController.getWatchLater);

module.exports = router;