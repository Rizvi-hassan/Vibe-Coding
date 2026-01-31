import mongoose from 'mongoose';

/**
 * Connect to MongoDB using MONGODB_URI from environment.
 * Read at call time so dotenv has already loaded .env.
 */
const connectDB = async () => {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        console.error('Error: MONGODB_URI is not defined. Add it to backend/.env');
        process.exit(1);
    }
    try {
        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
