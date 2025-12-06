const mongoose = require("mongoose");
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Debug: Check all environment variables
console.log('Available env variables:', Object.keys(process.env).filter(key => key.includes('MONGO') || key.includes('DB')));

// Try common variable names
const mongoURI = process.env.MONGO_URI || 
                 process.env.MONGODB_URI || 
                 process.env.DATABASE_URL || 
                 process.env.DB_URL ||
                 'mongodb://localhost:27017/giantstreamBackend';

console.log('Connecting to:', mongoURI.replace(/\/\/.*@/, '//***@')); // Hide credentials in log

mongoose
  .connect(mongoURI)
  .then(() => console.log('MongoDB connection successful!'))
  .catch(err => {
    console.log('MongoDB connection error:', err);
  });