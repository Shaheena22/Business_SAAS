require('dotenv').config();
const mongoose = require('mongoose');

const cleanDatabase = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/business_ops_hub';
    console.log(`Connecting to database: ${dbUri}...`);
    
    await mongoose.connect(dbUri);
    console.log('Connected successfully. Wiping database collections...');

    const collections = await mongoose.connection.db.collections();
    for (const collection of collections) {
      await collection.drop();
      console.log(`Dropped collection: ${collection.collectionName}`);
    }

    console.log('All collections dropped. Database is completely clean!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Database clean error:', error.message);
    process.exit(1);
  }
};

cleanDatabase();
