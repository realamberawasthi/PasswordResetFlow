const mongoose = require('mongoose');

/**
 * Connect to MongoDB Database
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/password_reset_db';
    
    if (mongoUri.includes('cluster.mongodb.net') && !mongoUri.includes('mongodb.net/')) {
      console.warn('[Database Warning] MONGO_URI appears to contain placeholder text. Please replace it with your real MongoDB Atlas connection string.');
    }

    const conn = await mongoose.connect(mongoUri);

    console.log(`[Database] MongoDB Connected Successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database Error] Connection failed: ${error.message}`);
    console.error('[Database Helper] Make sure MONGO_URI in your Render Environment Variables is set to a valid MongoDB Atlas connection string (e.g. mongodb+srv://<db_user>:<db_password>@cluster0.xxxxx.mongodb.net/password_reset_db?retryWrites=true&w=majority)');
    
    // In production, exit process on failure so container orchestrator is aware
    if (process.env.NODE_ENV === 'production' && !process.env.SUPPRESS_DB_EXIT) {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
