const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { UPLOAD_DIR } = require('./middleware/upload');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Security headers (allow uploaded images to be rendered cross-origin by React)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Build allowed origins from CLIENT_URL / FRONTEND_URL (comma-separated)
const configuredOrigins = [process.env.CLIENT_URL, process.env.FRONTEND_URL]
  .filter(Boolean)
  .join(',')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter((origin) => origin && origin !== 'MY_FRONTEND_URL');

const corsOptions = {
  origin(origin, callback) {
    // Allow requests without Origin header (curl, Postman, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, '');

    // Allow localhost / 127.0.0.1 on any port (for local frontend development)
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalizedOrigin)) {
      return callback(null, true);
    }

    // Allow explicitly configured frontend URL(s)
    if (configuredOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    // Allow Vercel frontend deployments unless STRICT_CORS=true
    if (
      process.env.STRICT_CORS !== 'true' &&
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin)
    ) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS policy'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body parsers
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Static folder for uploaded complaint images
app.use('/uploads', express.static(UPLOAD_DIR));

// Ensure MongoDB connection is ready on serverless cold starts (e.g., Vercel)
app.use(async (req, _res, next) => {
  if (req.path === '/' || mongoose.connection.readyState === 1) {
    return next();
  }
  try {
    await connectDB();
    return next();
  } catch (err) {
    if (req.path === '/api/health') {
      return next();
    }
    return next(err);
  }
});

// Health check endpoint (includes live MongoDB connection state)
const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

app.get('/api/health', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  res.status(readyState === 1 ? 200 : 503).json({
    success: readyState === 1,
    service: 'Bengaluru CivicFix API',
    environment: process.env.NODE_ENV || 'development',
    database: DB_STATES[readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);

// Root route
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Bengaluru CivicFix API. Visit /api/health for status.',
  });
});

// 404 & centralized error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
