const Notification = require('../Modals/notification');
const User = require('../Modals/user');

// Get notifications for a user
exports.getNotifications = async (req, res) => {
    try {
        const { userId } = req.params;
        
        const notifications = await Notification.find({ recipient: userId })
            .populate('sender', 'userName channelName profilePic')
            .populate('relatedVideo', 'title thumbnail')
            .populate('relatedComment', 'text')
            .sort({ createdAt: -1 })
            .limit(50);
        
        res.status(200).json({
            success: true,
            notifications: notifications
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
};

// Mark notifications as read
exports.markAsRead = async (req, res) => {
    try {
        const { userId } = req.params;
        const { notificationIds } = req.body;
        
        if (notificationIds && notificationIds.length > 0) {
            // Mark specific notifications as read
            await Notification.updateMany(
                { _id: { $in: notificationIds }, recipient: userId },
                { read: true }
            );
        } else {
            // Mark all notifications as read
            await Notification.updateMany(
                { recipient: userId, read: false },
                { read: true }
            );
        }
        
        res.status(200).json({
            success: true,
            message: 'Notifications marked as read'
        });
    } catch (error) {
        console.error('Error marking notifications as read:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
};

// Create notification
exports.createNotification = async (recipientId, senderId, type, message, relatedVideo = null, relatedComment = null) => {
    try {
        // Don't create notification if recipient is the same as sender
        if (recipientId.toString() === senderId.toString()) {
            return null;
        }
        
        const notification = new Notification({
            recipient: recipientId,
            sender: senderId,
            type,
            message,
            relatedVideo,
            relatedComment
        });
        
        await notification.save();
        return notification;
    } catch (error) {
        console.error('Error creating notification:', error);
        return null;
    }
};

// Get unread notification count
exports.getUnreadCount = async (req, res) => {
    try {
        const { userId } = req.params;
        
        const count = await Notification.countDocuments({ 
            recipient: userId, 
            read: false 
        });
        
        res.status(200).json({
            success: true,
            unreadCount: count
        });
    } catch (error) {
        console.error('Error fetching unread count:', error);
        res.status(500).json({ error: 'Server error', message: error.message });
    }
};
