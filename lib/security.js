/**
 * Shared Security, Session Token (HMAC-SHA256), CORS & Validation Utilities
 * Placed in /lib (outside /api) so it is never exposed as a public Vercel endpoint.
 */

const crypto = require('crypto');

const PASSCODE_SALT = 'akash_bora_devops_salt_2026';
const DEFAULT_MASTER_HASH = '12279de1f1e9caf5be0faf4cafa5e7851427dac21d984ef1c11f4741c287a099';
const SESSION_COOKIE_NAME = 'ab_admin_session';
const SESSION_TTL_SECONDS = 900; // 15 minutes

const ALLOWED_ORIGINS = new Set([
  'https://akash-bora-portfolio.vercel.app',
  'https://akash-bora-portfolio-new.vercel.app'
]);

function getSigningSecret() {
  const base =
    process.env.SESSION_SECRET ||
    process.env.ADMIN_PASSCODE ||
    process.env.ADMIN_KEY ||
    process.env.POSTGRES_URL ||
    DEFAULT_MASTER_HASH;
  return crypto
    .createHash('sha256')
    .update(`ab_session_key_v2::${base}`)
    .digest();
}

function hashPasscode(passcode) {
  return crypto
    .createHash('sha256')
    .update(String(passcode) + PASSCODE_SALT)
    .digest('hex');
}

function safeEqualHex(hexA, hexB) {
  if (typeof hexA !== 'string' || typeof hexB !== 'string') return false;
  if (hexA.length !== hexB.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(hexA, 'utf8'), Buffer.from(hexB, 'utf8'));
  } catch {
    return false;
  }
}

function verifyPasscode(passcode) {
  if (typeof passcode !== 'string' || passcode.length === 0 || passcode.length > 128) {
    return false;
  }
  const enteredHash = hashPasscode(passcode);
  const envPasscode = process.env.ADMIN_PASSCODE || process.env.ADMIN_KEY;

  if (envPasscode) {
    const envHash = hashPasscode(envPasscode);
    return safeEqualHex(enteredHash, envHash);
  }
  return safeEqualHex(enteredHash, DEFAULT_MASTER_HASH);
}

function signSessionToken(ttlSeconds = SESSION_TTL_SECONDS) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: 'admin',
    iat: now,
    exp: now + ttlSeconds,
    jti: crypto.randomBytes(12).toString('hex')
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifySessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');

  if (!safeEqualHex(sigB64, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.sub !== 'admin') return null;
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp < now) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[key] = val;
    }
  });
  return cookies;
}

function isAuthorized(req) {
  const cookies = parseCookies(req);
  if (cookies[SESSION_COOKIE_NAME] && verifySessionToken(cookies[SESSION_COOKIE_NAME])) {
    return true;
  }
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (verifySessionToken(token)) return true;
  }
  return false;
}

function buildSessionCookie(token, maxAgeSeconds = SESSION_TTL_SECONDS) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSeconds}`
  ];
  if (isProd) parts.push('Secure');
  return parts.join('; ');
}

function applySecurityHeaders(req, res, methods = 'GET,OPTIONS', allowPublicCors = false) {
  const origin = req.headers.origin;
  const isLocalOrigin =
    typeof origin === 'string' &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

  if (allowPublicCors && !origin) {
    res.setHeader('Access-Control-Allow-Origin', 'https://akash-bora-portfolio.vercel.app');
  } else if (origin && (ALLOWED_ORIGINS.has(origin) || isLocalOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Confirm-Action'
  );
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = {
  SESSION_TTL_SECONDS,
  verifyPasscode,
  signSessionToken,
  isAuthorized,
  buildSessionCookie,
  applySecurityHeaders,
  escapeHtml
};
