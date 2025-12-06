const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    type: {
        type: String,
        enum: ['like', 'comment', 'subscription'],
        required: true
    },
    message: {
        type: String,
        required: true
    },
    relatedVideo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'video'
    },
    relatedComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'comment'
    },
    read: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('notification', notificationSchema);
