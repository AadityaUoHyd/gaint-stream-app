const express = require('express');
const router = express.Router();
const videoController = require('../Controllers/video');
const auth = require('../middleware/authentication');

// Use Cloudinary upload middleware from controller
router.post('/video', auth, videoController.uploadFiles, videoController.uploadVideo);

router.get('/allVideo', videoController.getAllVideo);
router.get('/getVideoById/:id', videoController.getVideoById);
router.get('/:userId/channel', videoController.getAllVideoByUserID);

// Like and dislike routes
router.post('/like/:id', videoController.likeVideo);
router.post('/dislike/:id', videoController.dislikeVideo);

// View increment route
router.post('/incrementViews/:id', videoController.incrementViews);

// Delete video route
router.delete('/:id', videoController.deleteVideo);

module.exports = router;