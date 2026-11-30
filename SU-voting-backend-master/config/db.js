const { Pool } = require('pg');
require('dotenv').config();

const sslEnabled = process.env.DATABASE_SSL === 'true';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: sslEnabled
    ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' }
    : false,
  family: 4, // avoids IPv6 issues
});

pool.on('connect', () => {
  console.log('Connected to database');
});

pool.on('error', (err) => {
  console.error('Unexpected DB error', err);
  process.exit(1);
});

module.exports = pool;
