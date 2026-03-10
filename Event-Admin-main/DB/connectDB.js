import mongoose from "mongoose";
import { debugError, debugLog } from '../utils/logger.js';


const connectDB = async() => {
    try {
        await mongoose.connect(process.env.MONGO_URL)
        debugLog("DB connected ")
    } catch (err) {
        debugError("Error in connectDB : ",err.message)
        process.exit(1);
    }
}

export default connectDB;