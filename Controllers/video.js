const mongoose = require('mongoose');
const Video = require('../Modals/video');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const dotenv = require('dotenv');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');

dotenv.config();

// Helper function to calculate video duration
const getVideoDuration = (videoUrl) => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoUrl, (err, metadata) => {
      if (err) {
        resolve('0:00'); // Return default duration on error
        return;
      }
      
      const duration = metadata.format.duration;
      const minutes = Math.floor(duration / 60);
      const seconds = Math.floor(duration % 60);
      const formattedDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      resolve(formattedDuration);
    });
  });
};

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure storage for both videos and images
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: (req, file) => {
      if (file.mimetype.startsWith('video/')) {
        return 'giantstream/videos';
      } else if (file.mimetype.startsWith('image/')) {
        return 'giantstream/thumbnails';
      }
      return 'giantstream/others';
    },
    resource_type: (req, file) => {
      if (file.mimetype.startsWith('video/')) {
        return 'video';
      } else if (file.mimetype.startsWith('image/')) {
        return 'image';
      }
      return 'auto';
    },
    allowed_formats: (req, file) => {
      if (file.mimetype.startsWith('video/')) {
        return ['mp4', 'mov', 'avi', 'mkv'];
      } else if (file.mimetype.startsWith('image/')) {
        return ['jpg', 'jpeg', 'png', 'gif'];
      }
      return ['jpg', 'jpeg', 'png', 'gif', 'mp4', 'mov', 'avi', 'mkv'];
    },
    public_id: (req, file) => {
      const prefix = file.mimetype.startsWith('video/') ? 'video' : 'thumbnail';
      return `${prefix}-${Date.now()}`;
    },
  },
});

// Configure multer for file uploads
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

// Upload middleware
exports.uploadFiles = upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]);

exports.uploadVideo = async (req, res) => {
    try {
        const { title, description, category, videoDuration } = req.body;
        const userId = req.user.id; // From auth middleware
        
        // Check if video file was uploaded
        if (!req.files?.video) {
            return res.status(400).json({ error: 'Video file is required' });
        }

        // Get uploaded files from Cloudinary
        const videoFile = req.files?.video?.[0];
        const thumbnailFile = req.files?.thumbnail?.[0] || null;

        // Get Cloudinary URLs
        const videoLink = videoFile?.path || videoFile?.secure_url;
        let thumbnailLink = null;
        
        if (thumbnailFile) {
            thumbnailLink = thumbnailFile.path || thumbnailFile.secure_url;
        } else {
            // Generate thumbnail from video or use default
            thumbnailLink = 'https://picsum.photos/320/180?random=' + Date.now();
        }

        const newVideo = new Video({
            user: userId,
            title,
            description,
            videoLink,
            thumbnail: thumbnailLink,
            videoType: category || "All", // Use category or default to "All"
            videoDuration: videoDuration || "0:00" // Use client-side calculated duration
        });

        await newVideo.save();
        
        // Populate user information
        await newVideo.populate('user', 'channelName profilePic userName');

        res.status(201).json({ 
            success: true, 
            video: newVideo,
            message: 'Video uploaded successfully to Cloudinary'
        });

    } catch (error) {
        // Upload error
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}


exports.getAllVideo = async(req,res)=>{
    try{
        const videos = await Video.find().populate('user','channelName profilePic userName createdAt subscribers subscribersList');
        res.status(200).json({ success: "true", "videos": videos });
    }catch (error){
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

exports.getVideoById = async (req, res) => {
    try {
        let { id } = req.params;
        const video = await Video.findById(id).populate('user', 'channelName profilePic userName createdAt about subscribers subscribersList');
        
        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }
        
        res.status(200).json({ success: true, video: video });
    } catch (error) {
        console.log('Error in getVideoById:', error.message);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

exports.getAllVideoByUserID = async (req, res) => {
    try {
        let { userId } = req.params;
        const videos = await Video.find({ user: userId }).populate('user', 'channelName profilePic userName createdAt about');
        res.status(200).json({ success: true, videos: videos });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

// Increment video views
exports.incrementViews = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body; // Get userId from request body
        
        const video = await Video.findById(id);
        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }
        
        // Current views
        
        // Increment view count
        video.views = (video.views || 0) + 1;
        await video.save();
        
        // Add to user's view history if userId is provided
        if (userId) {
            const User = require('../Modals/user');
            const user = await User.findById(userId);
            
            if (user) {
                if (!user.viewHistory) {
                    user.viewHistory = [];
                }
                
                const videoIdStr = video._id.toString();
                const isAlreadyInHistory = user.viewHistory.some(id => id.toString() === videoIdStr);
                
                // Always move video to the end of history (most recent)
                // Remove if it exists, then add to the end
                if (isAlreadyInHistory) {
                    user.viewHistory = user.viewHistory.filter(id => id.toString() !== videoIdStr);
                }
                
                // Add video to the end of history (most recent)
                user.viewHistory.push(video._id);
                
                // Keep only last 100 videos in history
                if (user.viewHistory.length > 100) {
                    user.viewHistory = user.viewHistory.slice(-100);
                }
                
                await user.save();
                // View history saved successfully
            } else {
                // User not found for ID
            }
        } else {
            // No userId provided, skipping view history
        }
        
        res.status(200).json({ 
            success: true, 
            views: video.views,
            message: 'View count incremented successfully'
        });
    } catch (error) {
        // Error in incrementViews
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

// Fresh Like Video Implementation
exports.likeVideo = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;
        
        const video = await Video.findById(id);
        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }
        
        // Initialize arrays if needed
        if (!video.likedBy) video.likedBy = [];
        if (!video.dislikedBy) video.dislikedBy = [];
        
        // Check if user is already in likedBy or dislikedBy
        const userLikedIndex = video.likedBy.findIndex(id => id.toString() === userId);
        const userDislikedIndex = video.dislikedBy.findIndex(id => id.toString() === userId);
        
        let isLiked = false;
        let likeCount = video.like;
        let dislikeCount = video.dislike;
        
        // Remove user from both arrays first
        if (userLikedIndex !== -1) {
            video.likedBy.splice(userLikedIndex, 1);
            likeCount = Math.max(0, likeCount - 1);
            
            // Remove from user's liked videos
            const User = require('../Modals/user');
            const user = await User.findById(userId);
            if (user && user.likedVideos) {
                user.likedVideos = user.likedVideos.filter(videoId => videoId.toString() !== video._id.toString());
                await user.save();
            }
        }
        if (userDislikedIndex !== -1) {
            video.dislikedBy.splice(userDislikedIndex, 1);
            dislikeCount = Math.max(0, dislikeCount - 1);
        }
        
        // If user was not liked before, add to likedBy
        if (userLikedIndex === -1) {
            video.likedBy.push(userId);
            likeCount += 1;
            isLiked = true;
            
            // Add to user's liked videos
            const User = require('../Modals/user');
            const user = await User.findById(userId);
            if (user) {
                if (!user.likedVideos) user.likedVideos = [];
                if (!user.likedVideos.includes(video._id)) {
                    user.likedVideos.push(video._id);
                    await user.save();
                }
            }
            
            // Create notification
            const NotificationController = require('./notification');
            const senderUser = await User.findById(userId);
            if (video.user && video.user._id.toString() !== userId) {
                await NotificationController.createNotification(
                    video.user._id,
                    userId,
                    'like',
                    `${senderUser.channelName} liked your video "${video.title}"`,
                    video._id
                );
            }
        }
        
        // Update video counts and save
        video.like = likeCount;
        video.dislike = dislikeCount;
        await video.save();
        
        res.status(200).json({ 
            success: true, 
            liked: isLiked,
            disliked: false,
            likeCount: video.like,
            dislikeCount: video.dislike
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
};

// Fresh Dislike Video Implementation  
exports.dislikeVideo = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;
        
        const video = await Video.findById(id);
        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }
        
        // Initialize arrays if needed
        if (!video.likedBy) video.likedBy = [];
        if (!video.dislikedBy) video.dislikedBy = [];
        
        // Check if user is already in likedBy or dislikedBy
        const userLikedIndex = video.likedBy.findIndex(id => id.toString() === userId);
        const userDislikedIndex = video.dislikedBy.findIndex(id => id.toString() === userId);
        
        let isDisliked = false;
        let likeCount = video.like;
        let dislikeCount = video.dislike;
        
        // Remove user from both arrays first
        if (userLikedIndex !== -1) {
            video.likedBy.splice(userLikedIndex, 1);
            likeCount = Math.max(0, likeCount - 1);
            
            // Remove from user's liked videos
            const User = require('../Modals/user');
            const user = await User.findById(userId);
            if (user && user.likedVideos) {
                user.likedVideos = user.likedVideos.filter(videoId => videoId.toString() !== video._id.toString());
                await user.save();
            }
        }
        if (userDislikedIndex !== -1) {
            video.dislikedBy.splice(userDislikedIndex, 1);
            dislikeCount = Math.max(0, dislikeCount - 1);
        }
        
        // If user was not disliked before, add to dislikedBy
        if (userDislikedIndex === -1) {
            video.dislikedBy.push(userId);
            dislikeCount += 1;
            isDisliked = true;
        }
        
        // Update video counts and save
        video.like = likeCount;
        video.dislike = dislikeCount;
        await video.save();
        
        res.status(200).json({ 
            success: true, 
            liked: false,
            disliked: isDisliked,
            likeCount: video.like,
            dislikeCount: video.dislike
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
};

// Delete Video Implementation
exports.deleteVideo = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.body.userId; // Get userId from request body for authorization
        
        const video = await Video.findById(id);
        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }
        
        // Check if user owns this video
        if (video.user.toString() !== userId) {
            return res.status(403).json({ success: false, message: 'You can only delete your own videos' });
        }
        
        // Delete video from Cloudinary
        if (video.videoUrl) {
            try {
                const publicId = video.videoUrl.split('/').pop().split('.')[0];
                await cloudinary.uploader.destroy(publicId, { resource_type: 'video' });
            } catch (error) {
                // Continue even if Cloudinary deletion fails
            }
        }
        
        // Delete thumbnail from Cloudinary
        if (video.thumbnail) {
            try {
                const publicId = video.thumbnail.split('/').pop().split('.')[0];
                await cloudinary.uploader.destroy(publicId);
            } catch (error) {
                // Continue even if Cloudinary deletion fails
            }
        }
        
        // Remove video from all users' likedVideos, viewHistory, watchLater
        const User = require('../Modals/user');
        await User.updateMany(
            {},
            {
                $pull: {
                    likedVideos: video._id,
                    viewHistory: video._id,
                    watchLater: video._id
                }
            }
        );
        
        // Delete all comments related to this video
        const Comment = require('../Modals/comment');
        await Comment.deleteMany({ video: video._id });
        
        // Delete all notifications related to this video
        const Notification = require('../Modals/notification');
        await Notification.deleteMany({ relatedVideo: video._id });
        
        // Delete the video
        await Video.findByIdAndDelete(id);
        
        res.status(200).json({ 
            success: true, 
            message: 'Video deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error', message: error.message });
    }
};
