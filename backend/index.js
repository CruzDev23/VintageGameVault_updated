require('dotenv').config();
const { connectDB } = require('./src/config/db');
const app = require('./app');
const { seedIfEmpty } = require('./src/seed/seed');

const startServer = async () => {
    try {
        await connectDB();
        await seedIfEmpty();
        app.listen(3000, () => {
            console.log("Server up in http://localhost:3000");
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
};

startServer();

