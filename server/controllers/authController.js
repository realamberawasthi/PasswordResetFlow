const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateResetToken, hashToken } = require('../utils/tokenUtils');
const sendResetEmail = require('../utils/sendEmail');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Field validation
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please fill in all required fields (name, email, password).');
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400);
      throw new Error('User with this email already exists.');
    }

    // Hash password using bcryptjs
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user in database
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password.');
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    // Verify password match
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send password reset email
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400);
      throw new Error('Please provide a valid email address.');
    }

    // Search user in database
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      res.status(404);
      throw new Error('User with this email does not exist.');
    }

    // Generate secure reset token (15 minute expiration)
    const { rawToken, hashedToken, expiresAt } = generateResetToken(15);

    // Save token hash and expiration to user document
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = expiresAt;
    await user.save();

    // Construct full reset URL for email
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;

    // Send reset email via Nodemailer
    const emailResult = await sendResetEmail({
      toEmail: user.email,
      userName: user.name,
      resetUrl,
      expiryMinutes: 15
    });

    res.status(200).json({
      success: true,
      message: 'Password reset link has been sent to your email.',
      previewUrl: emailResult.previewUrl || null
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify reset token validity and expiry
 * @route   GET /api/auth/reset-password/:token
 * @access  Public
 */
const verifyResetToken = async (req, res, next) => {
  try {
    const rawToken = req.params.token;
    if (!rawToken) {
      res.status(400);
      throw new Error('Reset token is required.');
    }

    const hashedToken = hashToken(rawToken);

    // Search user by hashed token
    const user = await User.findOne({ resetPasswordToken: hashedToken });

    if (!user) {
      return res.status(400).json({
        success: false,
        status: 'INVALID',
        message: 'Invalid password reset link.'
      });
    }

    // Check token expiration
    if (user.resetPasswordExpires < new Date()) {
      return res.status(400).json({
        success: false,
        status: 'EXPIRED',
        message: 'Password reset link has expired. Please request a new password reset link.'
      });
    }

    res.status(200).json({
      success: true,
      status: 'VALID',
      message: 'Password reset token is valid.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password with token
 * @route   POST /api/auth/reset-password/:token
 * @access  Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const rawToken = req.params.token;
    const { password } = req.body;

    if (!rawToken) {
      res.status(400);
      throw new Error('Reset token is required.');
    }

    if (!password) {
      res.status(400);
      throw new Error('Please enter a new password.');
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }

    const hashedToken = hashToken(rawToken);

    // Find user with matching token
    const user = await User.findOne({ resetPasswordToken: hashedToken });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid password reset link.'
      });
    }

    // Check expiration explicitly
    if (user.resetPasswordExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Password reset link has expired. Please request a new password reset link.'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Clear reset token and expiration date
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully. You can now login with your new password.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  verifyResetToken,
  resetPassword
};
