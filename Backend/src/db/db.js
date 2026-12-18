const mongoose = require('mongoose');

let connectionPromise;

async function connectDB() {
    const mongoUrl = process.env.mongodb_url;
    if (!mongoUrl) {
        throw new Error('Missing mongodb_url environment variable');
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (mongoose.connection.readyState === 0) {
        connectionPromise = undefined;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(mongoUrl)
            .then(() => {
                console.log('Connected to MongoDB');
                return mongoose.connection;
            })
            .catch((error) => {
                connectionPromise = undefined;
                throw error;
            });
    }

    return connectionPromise;
}

module.exports = connectDB;