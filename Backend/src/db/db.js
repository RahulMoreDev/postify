const mongoose = require('mongoose');

async function connectDB() {
    const mongoUrl = process.env.mongodb_url;
    if (!mongoUrl) {
        throw new Error('Missing mongodb_url environment variable');
    }

    await mongoose.connect(mongoUrl);
    console.log('Connected to MongoDB');
}

module.exports = connectDB;