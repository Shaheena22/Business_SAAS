const mongoose = require('mongoose');
const dns = require('dns');

// Bypass local DNS SRV resolution issues (querySrv ECONNREFUSED) by using Google and Cloudflare DNS
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {
  console.warn(`Could not set custom DNS servers: ${err.message}`);
}

const connectDB = async () => {
  let uri = process.env.MONGODB_URI;
  console.log('Connecting to database...');

  try {
    // Attempt connection to the configured MONGODB_URI first
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return;
  } catch (dbError) {
    console.warn(`Connection failed to configured database: ${dbError.message}`);
    console.log('Attempting to fall back to in-memory MongoDB replica set...');

    try {
      const { MongoMemoryReplSet } = require('mongodb-memory-server');
      console.log('Initializing in-memory replica set (version 5.0.19)...');
      
      const replSet = await MongoMemoryReplSet.create({
        binary: {
          version: '5.0.19'
        },
        replSet: {
          count: 1 // Single node replica set is sufficient and fast
        }
      });
      
      uri = replSet.getUri();
      console.log(`In-memory MongoDB Replica Set started at URI: ${uri}`);
      
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB Connected (In-Memory Fallback): ${conn.connection.host}`);
    } catch (memError) {
      console.error(`Fatal database connection error: ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
