const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(
        `Bengaluru CivicFix backend running on http://localhost:${PORT} (${
          process.env.NODE_ENV || 'development'
        })`
      );
    });

    // Graceful shutdown
    process.on('SIGINT', () => {
      server.close(() => {
        console.log('Backend server shut down cleanly.');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start backend server:', error.message);
    process.exit(1);
  }
}

startServer();
