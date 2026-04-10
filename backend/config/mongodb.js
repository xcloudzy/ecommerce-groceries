import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

const connectDB = async () =>{

    mongoose.connection.on('connected',()=>{
        console.log("DB Connected")
    })

    try {
        let uri = process.env.MONGODB_URI;
        try {
            await mongoose.connect(`${uri}/miniproject`);
            console.log("Connected to local MongoDB");
        } catch (localError) {
            console.log("Local MongoDB connection failed, falling back to In-Memory DB...");
            const mongoServer = await MongoMemoryServer.create();
            uri = mongoServer.getUri();
            await mongoose.connect(uri);
            console.log("Connected to In-Memory MongoDB");
        }
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
    }
}
export default connectDB