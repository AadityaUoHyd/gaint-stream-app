var express = require("express");
var app = express();
var port = 8000
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');

app.use(cors({
    origin: 'http://localhost:3000', // Your React app's URL
    credentials: true
  }))

app.use(express.json());
app.use(cookieParser());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

require('./Connection/conn');

const AuthRoutes = require('./Routes/user');
const VideoRoutes = require('./Routes/video');
const CommentRoutes = require('./Routes/comment');
const NotificationRoutes = require('./Routes/notification');

app.use('/auth',AuthRoutes);
app.use('/api',VideoRoutes);
app.use('/commentApi',CommentRoutes);
app.use('/notifications',NotificationRoutes);


app.listen(port,()=>{console.log("Our backend project is running on Port 8000")});