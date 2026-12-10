const dns = require('dns');
const mongoose = require('mongoose');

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
 * Never logs credentials or connection strings.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('PASTE_YOUR')) {
    throw new Error(
      'MONGO_URI is missing or still contains placeholder text in backend/.env'
    );
  }

  ensureSrvDnsResolution(mongoUri);
  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `MongoDB connected successfully: host="${conn.connection.host}", db="${conn.connection.name}"`
  );

  return conn;
}

module.exports = connectDB;
