/**
 * Vercel Serverless Function: Hardened Admin Inquiries Management API
 * Path: /api/messages
 * Methods: GET, PATCH, DELETE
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

const VALID_STATUSES = new Set(['unread', 'replied']);

module.exports = async (req, res) => {
  applySecurityHeaders(req, res, 'GET,OPTIONS,PATCH,DELETE');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({
      error: 'Unauthorized. Valid admin session required.'
    });
  }

  const dbPool = getPool();

  if (req.method === 'GET') {
    if (!dbPool) {
      return res.status(200).json({
        success: true,
        source: 'local-fallback',
        database: 'local-browser',
        messages: []
      });
    }

    try {
      const client = await dbPool.connect();
      try {
        const dbInfo = await client.query('SELECT current_database() AS db;');
        const databaseName = dbInfo.rows[0]?.db || 'neondb';

        const result = await client.query(`
          SELECT id, name, email, subject, topic, message, status, created_at AS "createdAt"
          FROM inquiries
          ORDER BY created_at DESC
          LIMIT 300;
        `);
        return res.status(200).json({
          success: true,
          source: 'postgresql',
          database: databaseName,
          total: result.rows.length,
          messages: result.rows
        });
      } finally {
        client.release();
      }
    } catch (err) {
      console.error('[POSTGRES FETCH ERROR]:', err);
      return res.status(500).json({ error: 'Failed to fetch inquiries.' });
    }
  }

  if (req.method === 'PATCH') {
    const { id, status } = req.body || {};
    if (!id || typeof id !== 'string' || id.length > 64 || !VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid inquiry id or status.' });
    }

    if (!dbPool) {
      return res.status(200).json({ success: true, source: 'local-fallback' });
    }

    try {
      const client = await dbPool.connect();
      try {
        await client.query('UPDATE inquiries SET status = $1 WHERE id = $2', [status, id]);
        return res.status(200).json({ success: true, message: 'Status updated.' });
      } finally {
        client.release();
      }
    } catch (err) {
      console.error('[POSTGRES UPDATE ERROR]:', err);
      return res.status(500).json({ error: 'Failed to update inquiry.' });
    }
  }

  if (req.method === 'DELETE') {
    const { id, clearAll } = req.query || req.body || {};
    const isClearAll = clearAll === 'true' || clearAll === true;

    if (isClearAll && req.headers['x-confirm-action'] !== 'WIPE_ALL_INQUIRIES') {
      return res.status(400).json({ error: 'Confirmation header required for bulk deletion.' });
    }

    if (!isClearAll && !(id && typeof id === 'string' && id.length <= 64)) {
      return res.status(400).json({ error: 'Invalid or missing inquiry ID.' });
    }

    if (!dbPool) {
      return res.status(200).json({ success: true, source: 'local-fallback' });
    }

    try {
      const client = await dbPool.connect();
      try {
        if (isClearAll) {
          await client.query('DELETE FROM inquiries');
          console.log('[POSTGRES DB WIPED] All inquiries removed.');
          return res.status(200).json({ success: true, message: 'All inquiries cleared from PostgreSQL.' });
        }

        await client.query('DELETE FROM inquiries WHERE id = $1', [id]);
        return res.status(200).json({ success: true, message: 'Inquiry deleted.' });
      } finally {
        client.release();
      }
    } catch (err) {
      console.error('[POSTGRES DELETE ERROR]:', err);
      return res.status(500).json({ error: 'Failed to delete inquiry.' });
    }
  }

  return res.status(405).json({ error: 'Method Not Allowed.' });
};
