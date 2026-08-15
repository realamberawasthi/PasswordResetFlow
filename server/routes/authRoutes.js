const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  forgotPassword,
  verifyResetToken,
  resetPassword
} = require('../controllers/authController');

// Authentication & Registration Routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Password Reset Flow Routes
router.post('/forgot-password', forgotPassword);
router.get('/reset-password/:token', verifyResetToken);
router.post('/reset-password/:token', resetPassword);

module.exports = router;
