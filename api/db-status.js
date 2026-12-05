/**
 * Vercel Serverless Function: Authenticated PostgreSQL Connection Health Check
 * Path: /api/db-status
 * Methods: GET, POST
 */

const { Pool } = require('pg');
const { isAuthorized, applySecurityHeaders } = require('../lib/security');

let pool;
function getPool() {
  if (!pool) {
    const connectionString =
      process.env.POSTGRES_URL ||
      process.env.DATABASE_URL ||
      process.env.POSTGRES_URL_NON_POOLING ||
      process.env.POSTGRES_PRISMA_URL;

    if (connectionString) {
      pool = new Pool({
        connectionString,
        ssl: { rejectUnauthorized: false }
      });
    } else if (process.env.PGHOST && process.env.PGUSER) {
      pool = new Pool({
        host: process.env.PGHOST,
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE || 'akash-bora-portfolio-new',
        port: process.env.PGPORT ? parseInt(process.env.PGPORT, 10) : 5432,
        ssl: { rejectUnauthorized: false }
      });
    }
  }
  return pool;
}

module.exports = async (req, res) => {
  applySecurityHeaders(req, res, 'GET,POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Strictly enforce session authentication on DB diagnostics
  if (!isAuthorized(req)) {
    return res.status(401).json({
      connected: false,
      error: 'Unauthorized. Valid admin session required.'
    });
  }

  const dbPool = getPool();
  const envDetected = process.env.POSTGRES_URL
    ? 'POSTGRES_URL'
    : process.env.DATABASE_URL
      ? 'DATABASE_URL'
      : process.env.POSTGRES_URL_NON_POOLING
        ? 'POSTGRES_URL_NON_POOLING'
        : process.env.PGHOST
          ? 'PGHOST_VARIABLES'
          : 'NONE';

  if (!dbPool) {
    return res.status(200).json({
      connected: false,
      status: 'pending_configuration',
      message: 'No PostgreSQL connection string detected in Vercel environment variables.',
      envDetected: 'NONE'
    });
  }

  const startTime = Date.now();

  try {
    const client = await dbPool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS inquiries (
          id VARCHAR(64) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          subject VARCHAR(255),
          topic VARCHAR(255),
          message TEXT NOT NULL,
          status VARCHAR(32) DEFAULT 'unread',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      const countRes = await client.query('SELECT COUNT(*) AS total FROM inquiries;');
      const dbInfoRes = await client.query('SELECT current_database() AS db, version() AS version;');
      const latencyMs = Date.now() - startTime;

      return res.status(200).json({
        connected: true,
        status: 'live',
        database: dbInfoRes.rows[0]?.db || 'neondb',
        totalInquiries: parseInt(countRes.rows[0]?.total || '0', 10),
        latencyMs,
        envDetected,
        version: dbInfoRes.rows[0]?.version?.split(' ').slice(0, 2).join(' ')
      });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('[POSTGRES DIAGNOSTIC ERROR]:', err);
    return res.status(200).json({
      connected: false,
      status: 'connection_error',
      error: 'PostgreSQL health check failed. Verify Vercel environment variables.',
      envDetected,
      latencyMs: Date.now() - startTime
    });
  }
};
