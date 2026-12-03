const dns = require('dns');
const mongoose = require('mongoose');

let isConnected = false;

/**
 * Connect to MongoDB Atlas using MONGODB_URI.
 * Never fakes a connection: returns false and logs clearly when MONGODB_URI is missing or connection fails.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || !uri.trim()) {
    console.warn('[DB] MONGODB_URI is not set in .env. Database connection skipped (configure .env to enable MongoDB Atlas).');
    isConnected = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = conn.connection.readyState === 1;
    console.log(`[DB] MongoDB Atlas connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (err) {
    // Some local/ISP DNS resolvers refuse SRV lookups required by mongodb+srv:// URIs.
    if (uri.startsWith('mongodb+srv://') && /querySrv\s+(ECONNREFUSED|ETIMEOUT|ENOTFOUND)/i.test(err.message)) {
      console.warn('[DB] Local DNS refused SRV lookup; retrying MongoDB Atlas with public DNS (8.8.8.8, 1.1.1.1)...');
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 10000,
        });
        isConnected = conn.connection.readyState === 1;
        console.log(`[DB] MongoDB Atlas connected successfully: ${conn.connection.host}/${conn.connection.name}`);
        return true;
      } catch (retryErr) {
        isConnected = false;
        console.error(`[DB] MongoDB Atlas connection failed: ${retryErr.message}`);
        return false;
      }
    }

    isConnected = false;
    console.error(`[DB] MongoDB Atlas connection failed: ${err.message}`);
    return false;
  }
}

function getDBStatus() {
  return {
    connected: mongoose.connection.readyState === 1 && isConnected,
    readyState: mongoose.connection.readyState,
    configured: Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim()),
  };
}

module.exports = { connectDB, getDBStatus };
