const dns = require('dns');
const mongoose = require('mongoose');

let cachedConnectionPromise = null;

/**
 * On some Windows setups, Node's c-ares resolver defaults to loopback (127.0.0.1),
 * which causes `querySrv ECONNREFUSED` for mongodb+srv:// Atlas URIs.
 * If only loopback DNS servers are configured, fall back to Google/Cloudflare DNS.
 */
function ensureSrvDnsResolution(mongoUri) {
  if (!mongoUri.startsWith('mongodb+srv://')) return;
  const currentServers = dns.getServers();
  const onlyLoopback =
    currentServers.length > 0 &&
    currentServers.every((ip) => ip === '127.0.0.1' || ip === '::1');

  if (onlyLoopback) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
}

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Reuses active connection or in-flight promise (safe for both Node & Vercel Serverless).
 * Never logs credentials or connection strings.
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedConnectionPromise) {
    return cachedConnectionPromise;
  }

  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('PASTE_YOUR')) {
    throw new Error(
      'MONGO_URI is missing or still contains placeholder text in environment variables'
    );
  }

  ensureSrvDnsResolution(mongoUri);
  mongoose.set('strictQuery', true);

  cachedConnectionPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    })
    .then((conn) => {
      console.log(
        `MongoDB connected successfully: host="${conn.connection.host}", db="${conn.connection.name}"`
      );
      return conn;
    })
    .catch((err) => {
      cachedConnectionPromise = null;
      throw err;
    });

  return cachedConnectionPromise;
}

module.exports = connectDB;
