import CryptoJS from 'crypto-js';

// TODO: Move to .env file for production
const SECRET_KEY = 'OTOXEMAY_SECRET_KEY_2025';

/**
 * Hash password using AES encryption
 * @param {string} password - Plain text password
 * @returns {string} Encrypted password
 */
export const hashPassword = (password) => {
  return CryptoJS.AES.encrypt(password, SECRET_KEY).toString();
};

/**
 * Verify password against hashed password
 * @param {string} password - Plain text password
 * @param {string} hashedPassword - Encrypted password from database
 * @returns {boolean} True if password matches
 */
export const verifyPassword = (password, hashedPassword) => {
  try {
    const bytes = CryptoJS.AES.decrypt(hashedPassword, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return password === decrypted;
  } catch (error) {
    console.error('Error verifying password:', error);
    return false;
  }
};
