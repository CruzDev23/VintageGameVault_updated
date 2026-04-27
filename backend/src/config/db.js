const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DB_URL);
        console.log("DB connected successfully");
    } catch (error) {
        console.log("DB connection error:", error);
        throw error;
    }
}

module.exports = { connectDB };