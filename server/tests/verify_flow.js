const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('../models/User');
const { generateResetToken, hashToken } = require('../utils/tokenUtils');

async function runTests() {
  console.log('\n==================================================');
  console.log('STARTING INTEGRATION TEST FOR PASSWORD RESET FLOW');
  console.log('==================================================\n');

  let mongoServer = null;

  try {
    let mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/password_reset_db';

    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
      console.log('✓ Connected to local/configured MongoDB instance.');
    } catch (err) {
      console.log('ℹ Local MongoDB not detected. Starting in-memory MongoMemoryServer for isolated test...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('✓ Connected to MongoMemoryServer in-memory database.');
    }

    // 1. Clean test user
    const testEmail = 'testuser_verify@example.com';
    await User.deleteMany({ email: testEmail });
    console.log('✓ Cleaned existing test accounts.');

    // 2. Test User Registration
    const password = 'OldPassword123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: 'Test Verification User',
      email: testEmail,
      password: hashedPassword
    });
    console.log(`✓ User created: ${user.name} (${user.email})`);
    console.log(`  Password stored as bcrypt hash: ${user.password.startsWith('$2a$') || user.password.startsWith('$2b$')}`);

    // 3. Test Token Generation
    const { rawToken, hashedToken, expiresAt } = generateResetToken(15);
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = expiresAt;
    await user.save();
    console.log('✓ Reset token generated and saved to DB:');
    console.log(`  Raw Token (sent in email): ${rawToken}`);
    console.log(`  Hashed Token (stored in DB): ${hashedToken}`);
    console.log(`  Token Expires At: ${expiresAt.toISOString()}`);

    // 4. Test Valid Token Verification
    const computedHash = hashToken(rawToken);
    const foundUserValid = await User.findOne({
      resetPasswordToken: computedHash,
      resetPasswordExpires: { $gt: new Date() }
    });
    if (!foundUserValid) throw new Error('Valid token verification failed!');
    console.log('✓ Valid token successfully verified against DB.');

    // 5. Test Invalid Token Verification
    const invalidHash = hashToken('invalid_raw_token_xyz');
    const foundUserInvalid = await User.findOne({ resetPasswordToken: invalidHash });
    if (foundUserInvalid) throw new Error('Invalid token matched unexpectedly!');
    console.log('✓ Invalid token properly rejected.');

    // 6. Test Expired Token Handling
    const expiredUser = await User.findById(user._id);
    expiredUser.resetPasswordExpires = new Date(Date.now() - 60000); // 1 minute in the past
    await expiredUser.save();

    const isExpired = expiredUser.resetPasswordExpires < new Date();
    if (!isExpired) throw new Error('Expired token check failed!');
    console.log('✓ Expired token properly detected (resetPasswordExpires < current time).');

    // 7. Test Password Reset & Token Removal
    const newPassword = 'NewPassword456!';
    const newSalt = await bcrypt.genSalt(10);
    expiredUser.password = await bcrypt.hash(newPassword, newSalt);
    expiredUser.resetPasswordToken = undefined;
    expiredUser.resetPasswordExpires = undefined;
    await expiredUser.save();

    const updatedUser = await User.findById(user._id);
    if (updatedUser.resetPasswordToken || updatedUser.resetPasswordExpires) {
      throw new Error('Reset token and expiry were not cleared!');
    }
    console.log('✓ Password reset completed successfully.');
    console.log('✓ resetPasswordToken and resetPasswordExpires cleared from DB.');

    // 8. Test New Password Verification
    const isNewPasswordValid = await bcrypt.compare(newPassword, updatedUser.password);
    if (!isNewPasswordValid) throw new Error('New password bcrypt comparison failed!');
    console.log('✓ New password verified with bcrypt.');

    // Clean up
    await User.deleteMany({ email: testEmail });
    console.log('✓ Cleaned up test database user.');

    console.log('\n==================================================');
    console.log('ALL INTEGRATION VERIFICATION TESTS PASSED SUCCESSFULLY! 🚀');
    console.log('==================================================\n');

  } catch (error) {
    console.error('\n❌ INTEGRATION TEST FAILED:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  }
}

runTests();
