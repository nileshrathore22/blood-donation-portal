const mongoose = require('mongoose');

let dbStatus = {
  connected: false,
  mode: 'disconnected',
  host: '',
  error: null,
};

async function connectDB() {
  const atlasUri = process.env.MONGODB_URI;
  const localUri = process.env.LOCAL_MONGODB_URI || 'mongodb://127.0.0.1:27017/bloodconnect';

  if (atlasUri) {
    try {
      const conn = await mongoose.connect(atlasUri, {
        serverSelectionTimeoutMS: 7000,
      });
      dbStatus = {
        connected: true,
        mode: 'MongoDB Atlas',
        host: conn.connection.host,
        error: null,
      };
      console.log(`✅ Connected to MongoDB Atlas: ${conn.connection.host}`);
      return dbStatus;
    } catch (atlasErr) {
      console.warn(`⚠️ MongoDB Atlas connection failed (${atlasErr.message}). Falling back to local MongoDB...`);
      dbStatus.error = atlasErr.message;
    }
  }

  try {
    const conn = await mongoose.connect(localUri, {
      serverSelectionTimeoutMS: 5000,
    });
    dbStatus = {
      connected: true,
      mode: 'Local MongoDB',
      host: conn.connection.host,
      error: dbStatus.error ? `Atlas fallback used: ${dbStatus.error}` : null,
    };
    console.log(`✅ Connected to Local MongoDB: ${conn.connection.host}`);
    return dbStatus;
  } catch (localErr) {
    dbStatus = {
      connected: false,
      mode: 'disconnected',
      host: '',
      error: localErr.message,
    };
    console.error('❌ Both Atlas and Local MongoDB failed:', localErr.message);
    throw localErr;
  }
}

function getDBStatus() {
  return {
    ...dbStatus,
    readyState: mongoose.connection.readyState,
  };
}

module.exports = { connectDB, getDBStatus };
