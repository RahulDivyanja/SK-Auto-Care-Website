import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // console.log('MONGO_URL preview:', process.env.MONGO_URL?.slice(0,40));
    const conn = await mongoose.connect(process.env.MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    // console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};