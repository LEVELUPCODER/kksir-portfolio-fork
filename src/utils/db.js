import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

let cached = global._mongoose || { conn: null, promise: null };

async function dbConnect() {
  // During build time, skip database connection
  if (process.env.NODE_ENV === 'production' && !MONGODB_URI) {
    console.warn('⚠️ MONGODB_URI not found - skipping database connection during build');
    return null;
  }
  
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in .env file');
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('MongoDB Connected');
      return mongoose;
    }).catch((err) => {
      console.error('MongoDB Connection Error:', err);
      cached.promise = null; // Reset promise on error
      throw err;
    });
  }
  
  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
}

global._mongoose = cached;

export default dbConnect;
