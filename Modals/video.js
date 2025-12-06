const mongoose = require("mongoose");


const videoSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    title:{
        type:String,
        required:true,
    },
    description:{
        type:String,
    },
    videoLink:{
        type:String,
        required:true,
    },
    thumbnail:{
        type:String,
        required:true,
    },
    videoType:{
        type:String,
        default:"All"
    },
    views:{
        type:Number,
        default:0
    },
    like:{
        type:Number,
        default:0
    },
    dislike:{
        type:Number,
        default:0
    },
    likedBy:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user'
    }],
    dislikedBy:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user'
    }],
    videoDuration:{
        type:String,
        default:"0:00"
    }
},{timestamps:true})

module.exports = mongoose.model('video',videoSchema);
