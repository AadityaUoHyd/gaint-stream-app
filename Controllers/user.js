const User = require('../Modals/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cloudinary = require('cloudinary').v2;
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Multer for memory storage
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});


const cookieOptions = {
    httpOnly: true,
    secure: false, // Set to true in production with HTTPS
    sameSite: 'Lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

exports.signUp = async(req,res)=>{
    try{
        const { channelName, userName, email, about, profilePic, password } = req.body;
        
        // Check if user already exists
        const isExist = await User.findOne({ $or: [{ userName }, { email }] });
        if (isExist) {
            return res.status(400).json({ message: 'Username or email already exists' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create new user
        const newUser = new User({
            channelName,
            userName,
            email,
            about,
            profilePic,
            password: hashedPassword
        });
        
        await newUser.save();
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: newUser._id, userName: newUser.userName },
            process.env.JWT_SEC,
            { expiresIn: '7d' }
        );
        
        // Set cookie
        res.cookie('token', token, cookieOptions);
        
        res.status(201).json({ 
            message: 'Account created successfully',
            user: {
                id: newUser._id,
                channelName: newUser.channelName,
                userName: newUser.userName,
                email: newUser.email,
                profilePic: newUser.profilePic
            }
        });
        
    } catch (error){
        console.log('Signup error:', error);
        res.status(500).json({ error: 'Server error' });
    }
}

exports.signIn = async (req,res)=>{
    try{
        const { email, password } = req.body;
        
        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        
        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id, userName: user.userName },
            process.env.JWT_SEC,
            { expiresIn: '7d' }
        );
        
        // Set cookie
        console.log('Setting cookie with token for user:', user._id);
        res.cookie('token', token, cookieOptions);
        console.log('Cookie set successfully');
        
        res.status(200).json({ 
            message: 'Login successful',
            user: {
                id: user._id,
                channelName: user.channelName,
                userName: user.userName,
                email: user.email,
                profilePic: user.profilePic
            }
        });
        
    } catch (errorMsg){
        console.log('Login error:', errorMsg);
        res.status(500).json({ error: 'Server error' });
    }
}

exports.logout = async(req,res)=>{
    res.clearCookie('token', cookieOptions).json({ message: 'Logged out successfully' });
}

exports.getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Find user by ID
        const user = await User.findById(id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.status(200).json({ 
            user: {
                id: user._id,
                channelName: user.channelName,
                userName: user.userName,
                email: user.email,
                about: user.about,
                profilePic: user.profilePic,
                subscribers: user.subscribers || 0,
                totalViews: user.totalViews || 0,
                createdAt: user.createdAt,
                viewHistory: user.viewHistory || [],
                likedVideos: user.likedVideos || [],
                watchLater: user.watchLater || []
            }
        });
        
    } catch (error) {
        console.log('Get user error:', error);
        res.status(500).json({ error: 'Server error' });
    }
}

// Upload profile image
exports.uploadProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload_stream({
            resource_type: 'image',
            folder: 'giantstream/profiles',
            public_id: `profile-${Date.now()}`,
            overwrite: true,
            format: 'webp'
        }, (error, result) => {
            if (error) {
                console.log('Cloudinary upload error:', error);
                return res.status(500).json({ message: 'Upload failed' });
            }
            
            res.status(200).json({ 
                success: true,
                profilePic: result.secure_url
            });
        });

        // Convert buffer to stream and upload
        const stream = require('stream');
        const bufferStream = new stream.PassThrough();
        bufferStream.end(req.file.buffer);
        bufferStream.pipe(result);
        
    } catch (error) {
        console.log('Profile image upload error:', error);
        res.status(500).json({ error: 'Server error' });
    }
}

// Middleware for profile image upload
exports.uploadProfileImageMiddleware = upload.single('profileImage');

// Subscribe/Unsubscribe to user
exports.subscribeUser = async (req, res) => {
    try {
        const { channelId } = req.params;
        const { userId } = req.body;
        
        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID required' });
        }
        
        const channelUser = await User.findById(channelId);
        if (!channelUser) {
            return res.status(404).json({ success: false, message: 'Channel not found' });
        }
        
        // Initialize subscribers list if it doesn't exist
        if (!channelUser.subscribersList) channelUser.subscribersList = [];
        
        const isSubscribed = channelUser.subscribersList.includes(userId);
        
        if (isSubscribed) {
            // Unsubscribe - remove from list and decrement count
            channelUser.subscribersList = channelUser.subscribersList.filter(id => id.toString() !== userId);
            channelUser.subscribers = Math.max(0, channelUser.subscribersList.length);
        } else {
            // Subscribe - add to list and update count
            channelUser.subscribersList.push(userId);
            channelUser.subscribers = channelUser.subscribersList.length;
            
            // Create notification for channel owner
            const NotificationController = require('./notification');
            const senderUser = await User.findById(userId);
            
            await NotificationController.createNotification(
                channelId,
                userId,
                'subscription',
                `${senderUser.channelName} subscribed to your channel`,
                null
            );
        }
        
        await channelUser.save();
        
        res.status(200).json({ 
            success: true, 
            subscribed: !isSubscribed,
            subscribers: channelUser.subscribers,
            subscribersList: channelUser.subscribersList
        });
    } catch (error) {
        console.log('Subscribe error:', error.message);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

// Get user by username
exports.getUserByUserName = async (req, res) => {
    try {
        const { userName } = req.params;
        console.log('Fetching user by userName:', userName);
        
        const user = await User.findOne({ userName });
        
        if (!user) {
            console.log('User not found for userName:', userName);
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        console.log('User found:', user.userName);
        console.log('User subscribers list (raw):', user.subscribersList);
        console.log('User subscribers count:', user.subscribers);
        
        // Manually populate subscribersList if needed
        if (user.subscribersList && user.subscribersList.length > 0) {
            const populatedSubscribers = await User.find({
                '_id': { $in: user.subscribersList }
            }).select('userName channelName profilePic');
            user.subscribersList = populatedSubscribers;
            console.log('Populated subscribers list:', populatedSubscribers);
        }
        
        // Get user's videos
        const Video = require('../Modals/video');
        const videos = await Video.find({ user: user._id })
            .sort({ createdAt: -1 })
            .populate('user', 'userName channelName profilePic');
        
        console.log('Found videos:', videos.length);
        
        // Calculate total views from all videos
        const totalViews = videos.reduce((sum, video) => {
            return sum + (video.views || video.viewCount || 0);
        }, 0);
        
        console.log('Calculated total views:', totalViews);
        
        res.status(200).json({ 
            success: true, 
            user: {
                ...user.toObject(),
                videos: videos,
                totalViews: totalViews,
                videoCount: videos.length
            }
        });
    } catch (error) {
        console.log('Error in getUserByUserName:', error.message);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

// Delete user account
exports.deleteAccount = async (req, res) => {
    try {
        const { id } = req.params;
        
        console.log('Deleting account for user ID:', id);
        
        // Find the user
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        // Delete all videos by this user
        const Video = require('../Modals/video');
        const deletedVideos = await Video.deleteMany({ user: id });
        console.log('Deleted videos:', deletedVideos.deletedCount);
        
        // Delete all comments by this user
        const Comment = require('../Modals/comment');
        const deletedComments = await Comment.deleteMany({ user: id });
        console.log('Deleted comments:', deletedComments.deletedCount);
        
        // Remove user from all subscribers lists
        await User.updateMany(
            { subscribersList: id },
            { $pull: { subscribersList: id }, $inc: { subscribers: -1 } }
        );
        
        // Delete the user
        await User.findByIdAndDelete(id);
        
        console.log('Account deleted successfully:', user.userName);
        
        res.status(200).json({ 
            success: true, 
            message: 'Account deleted successfully' 
        });
    } catch (error) {
        console.log('Error in deleteAccount:', error.message);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

// Clear view history
exports.clearHistory = async (req, res) => {
    try {
        const { userId } = req.body;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        user.viewHistory = [];
        await user.save();
        
        res.status(200).json({ 
            success: true, 
            message: 'History cleared successfully' 
        });
    } catch (error) {
        console.log('Error in clearHistory:', error.message);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

// Remove from history
exports.removeFromHistory = async (req, res) => {
    try {
        const { userId, videoId } = req.body;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        if (user.viewHistory) {
            user.viewHistory = user.viewHistory.filter(id => id.toString() !== videoId);
            await user.save();
        }
        
        res.status(200).json({ 
            success: true, 
            message: 'Removed from history successfully' 
        });
    } catch (error) {
        console.log('Error in removeFromHistory:', error.message);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

// Toggle watch later
exports.toggleWatchLater = async (req, res) => {
    try {
        const { userId, videoId } = req.body;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        if (!user.watchLater) {
            user.watchLater = [];
        }
        
        const isAlreadySaved = user.watchLater.some(id => id.toString() === videoId);
        
        if (isAlreadySaved) {
            // Remove from watch later
            user.watchLater = user.watchLater.filter(id => id.toString() !== videoId);
            await user.save();
            
            res.status(200).json({ 
                success: true, 
                saved: false,
                message: 'Removed from watch later' 
            });
        } else {
            // Add to watch later
            user.watchLater.push(videoId);
            await user.save();
            
            res.status(200).json({ 
                success: true, 
                saved: true,
                message: 'Added to watch later' 
            });
        }
    } catch (error) {
        console.log('Error in toggleWatchLater:', error.message);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

// Get watch later videos
exports.getWatchLater = async (req, res) => {
    try {
        const { userId } = req.params;
        
        const user = await User.findById(userId).populate('watchLater');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        res.status(200).json({ 
            success: true, 
            watchLater: user.watchLater || []
        });
    } catch (error) {
        console.log('Error in getWatchLater:', error.message);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}
