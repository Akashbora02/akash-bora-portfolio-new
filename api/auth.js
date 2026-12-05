/**
 * Vercel Serverless Function: Hardened Admin Authentication API
 * Path: /api/auth
 * Methods: GET (session status), POST (login & issue HttpOnly HMAC cookie), DELETE (logout)
 */

const {
  SESSION_TTL_SECONDS,
  verifyPasscode,
  signSessionToken,
  isAuthorized,
  buildSessionCookie,
  applySecurityHeaders
} = require('../lib/security');

module.exports = async (req, res) => {
  applySecurityHeaders(req, res, 'GET,POST,DELETE,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    const authenticated = isAuthorized(req);
    return res.status(authenticated ? 200 : 401).json({
      authenticated,
      ttlSeconds: authenticated ? SESSION_TTL_SECONDS : 0
    });
  }

  if (req.method === 'DELETE' || (req.method === 'POST' && req.query?.action === 'logout')) {
    res.setHeader('Set-Cookie', buildSessionCookie('', 0));
    return res.status(200).json({ success: true, message: 'Session terminated.' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { passcode } = req.body || {};

    if (!passcode || typeof passcode !== 'string') {
      return res.status(400).json({ success: false, error: 'Passcode is required.' });
    }

    if (verifyPasscode(passcode)) {
      const token = signSessionToken(SESSION_TTL_SECONDS);
      res.setHeader('Set-Cookie', buildSessionCookie(token, SESSION_TTL_SECONDS));
      return res.status(200).json({
        success: true,
        expiresIn: SESSION_TTL_SECONDS,
        message: 'Authentication successful.'
      });
    }

    // Small constant backoff to slow online brute-force attempts
    await new Promise((resolve) => setTimeout(resolve, 250));
    return res.status(401).json({
      success: false,
      error: 'Invalid security passcode.'
    });
  } catch (error) {
    console.error('[AUTH ERROR]:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication service unavailable.'
    });
  }
};
