import mongoose from 'mongoose';

// mongodb_uri as defined in .env file
const MONGODB_URI = process.env.MONGODB_URI || "";

// no uri defined throw error
if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI environment variable');
}

// &next, definig a variable to cache the mongodb connection
let cached = (global as any).mongoose;

// &next , let's check if connection not cached, let's store it in the previoulsy created variable
if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

const connectDB = async () => { 

    // &next, lets get the mongo connection if cached

    if (cached.conn) return cached.conn;

   // &let's store If no connection is in progress, start one and store the promise.
    if (!cached.promise) {
            cached.promise = mongoose.connect(MONGODB_URI).then((mongoose) => {
            return mongoose;
        });
    }
    // &let's, wait for the connection to finish return the connection and also store the response  
    cached.conn = await cached.promise;
    return cached.conn;
}

export default connectDB;