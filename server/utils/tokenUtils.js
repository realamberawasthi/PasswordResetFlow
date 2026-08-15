const crypto = require('crypto');

/**
 * Generates a secure random reset token and its hashed counterpart.
 * @param {number} expiryMinutes - Token expiry time in minutes (default: 15)
 * @returns {Object} { rawToken, hashedToken, expiresAt }
 */
const generateResetToken = (expiryMinutes = 15) => {
  // Generate 32 bytes of secure random cryptographic bytes
  const rawToken = crypto.randomBytes(32).toString('hex');

  // Hash the raw token using SHA-256 for secure DB storage
  const hashedToken = hashToken(rawToken);

  // Expiry time (default 15 minutes from now)
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  return {
    rawToken,
    hashedToken,
    expiresAt
  };
};

/**
 * Hash a raw token string using SHA-256
 * @param {string} token - The raw token
 * @returns {string} SHA-256 hash in hex
 */
const hashToken = (token) => {
  if (!token) return null;
  return crypto.createHash('sha256').update(token).digest('hex');
};

module.exports = {
  generateResetToken,
  hashToken
};
