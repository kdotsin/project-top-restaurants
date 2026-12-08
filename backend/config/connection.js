import mongoose from "mongoose";

export default async function connectDb() {
  try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('Connected to MongoDB');
    } catch (err) {
      console.error({ message: 'Failed to connect to MongoDB', details: err.message });
      // stop here instead of running a server that can't reach the database
      process.exit(1);
    }
}