const Comment = require('../Modals/comment');
const Video = require('../Modals/video');

exports.addComment = async(req,res)=>{
    try{
        const { videoId, message } = req.body;
        const userId = req.user?.id; // Get from authenticated user
        
        if (!videoId || !message || !userId) {
            return res.status(400).json({ 
                success: false, 
                message: 'Video ID, message, and authentication are required' 
            });
        }
        
        const newComment = new Comment({
            user: userId,
            video: videoId,
            message: message,
            parentComment: req.body.parentComment || null
        });
        
        await newComment.save();
        
        // Populate the comment before returning
        await newComment.populate('user', 'userName channelName profilePic');
        await newComment.populate('parentComment', 'user message createdAt');
        
        // Get video details for notification
        const video = await Video.findById(videoId).populate('user', 'userName channelName');
        
        // Create notification for video owner
        if (video && video.user && video.user._id.toString() !== userId) {
            const NotificationController = require('./notification');
            const User = require('../Modals/user');
            const senderUser = await User.findById(userId);
            
            await NotificationController.createNotification(
                video.user._id,
                userId,
                'comment',
                `${senderUser.channelName} commented on your video "${video.title}"`,
                videoId,
                newComment._id
            );
        }
        
        // Populate user info for response
        const populatedComment = await Comment.findById(newComment._id)
            .populate('user', 'userName channelName profilePic')
            .populate('video', 'title');
        
        res.status(201).json({ 
            success: true, 
            comment: populatedComment 
        });
        
    } catch (error){
        console.log('Add comment error:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

exports.getCommentByVideoId = async(req,res)=>{
    try{
        const { videoId } = req.params;
        
        if (!videoId) {
            return res.status(400).json({ 
                success: false, 
                message: 'Video ID is required' 
            });
        }
        
        const comments = await Comment.find({ video: videoId })
            .populate('user', 'userName channelName profilePic')
            .populate('parentComment', 'user message createdAt')
            .sort({ createdAt: -1 }); // Newest comments first
        
        res.status(200).json({ 
            success: true, 
            comments: comments 
        });
        
    } catch (error){
        console.log('Get comments error:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}

exports.deleteComment = async(req,res)=>{
    try{
        const { id } = req.params;
        const userId = req.user?.id; // Get from authenticated user
        
        if (!id || !userId) {
            return res.status(400).json({ 
                success: false, 
                message: 'Comment ID and authentication are required' 
            });
        }
        
        const comment = await Comment.findById(id);
        if (!comment) {
            return res.status(404).json({ 
                success: false, 
                message: 'Comment not found' 
            });
        }
        
        // Check if user owns the comment
        if (comment.user.toString() !== userId) {
            return res.status(403).json({ 
                success: false, 
                message: 'You can only delete your own comments' 
            });
        }
        
        await Comment.findByIdAndDelete(id);
        
        res.status(200).json({ 
            success: true, 
            message: 'Comment deleted successfully' 
        });
        
    } catch (error){
        console.log('Delete comment error:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
}
