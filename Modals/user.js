const mongoose = require("mongoose");


const userSchema = new mongoose.Schema({
    channelName:{
        type:String,
        required:true,
    },
    userName:{
        type:String,
        required:true,
        unique:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
    },
    about:{
        type:String,
        required:false, // Made optional since not all users may provide this
    },
    profilePic:{
        type:String,
        required:false, // Made optional since image upload may fail
    },
    subscribers:{
        type:Number,
        default:0
    },
    subscribersList:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user'
    }],
    totalViews:{
        type:Number,
        default:0
    },
    viewHistory:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'video'
    }],
    likedVideos:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'video'
    }],
    watchLater:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'video'
    }]
},{timestamps:true})

module.exports = mongoose.model('user',userSchema);
