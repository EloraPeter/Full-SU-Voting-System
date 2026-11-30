const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const passport = require('passport');
require('./config/passport')(passport);
const session = require('express-session');

dotenv.config();

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set in production');
}

if (isProduction) app.set('trust proxy', 1);

// Middleware
app.use(helmet());
const allowedOrigins = [
  'http://localhost:8000',
  'http://127.0.0.1:8000',
  ...(process.env.ALLOWED_ORIGINS || '').split(',').map(origin => origin.trim()).filter(Boolean)
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 🔥 THIS IS REQUIRED
app.options(/.*/, cors());

app.use(express.json());
app.use(morgan('dev'));
app.use(session({
    secret: process.env.SESSION_SECRET || 'local-only-change-me',
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
    }
}));
app.use(passport.initialize());
app.use(passport.session());


const pool = require('./config/db');

// Routes
const authRoutes = require('./api/v1/routes/authRoutes');
const contestRoutes = require('./api/v1/routes/contestRoutes');
const adminManageAuthRoutes = require('./api/admin/routes/authRoutes');
const adminManageContestRoutes = require('./api/admin/routes/contestRoutes');
const adminManagePermissionRoutes = require('./api/admin/routes/permissionRoutes');

// Public
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/categories', contestRoutes);

// Admin (to manage these functionalities)
app.use('/api/admin/auth', adminManageAuthRoutes);
app.use('/api/admin/categories', adminManageContestRoutes);
app.use('/api/admin/permissions', adminManagePermissionRoutes);

// Test route
app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      message: 'Server running',
      time: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`SU Voting System: Server running on port ${PORT}`);
});

