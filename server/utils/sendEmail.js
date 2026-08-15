const nodemailer = require('nodemailer');

/**
 * Send Password Reset Email using Nodemailer
 * @param {Object} options - { toEmail, userName, resetUrl, expiryMinutes }
 */
const sendResetEmail = async ({ toEmail, userName, resetUrl, expiryMinutes = 15 }) => {
  let transporter;

  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;
  const isEthereal = !emailUser || emailUser.includes('example') || emailUser === 'ethereal' || !emailPass;

  if (isEthereal) {
    // Generate Ethereal test account automatically for local development/testing
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('[Email Service] Using Ethereal SMTP fallback for local testing.');
  } else {
    // Custom / Real SMTP Configuration
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
      auth: {
        user: emailUser,
        pass: emailPass
      }
    });
  }

  const mailOptions = {
    from: process.env.EMAIL_FROM || '"Password Reset App" <no-reply@passwordreset.com>',
    to: toEmail,
    subject: 'Password Reset Request',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; color: #333; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
          .header { background: #0d6efd; color: #ffffff; padding: 24px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; font-weight: 600; }
          .content { padding: 30px; line-height: 1.6; }
          .btn-container { text-align: center; margin: 30px 0; }
          .btn { background-color: #0d6efd; color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; display: inline-block; font-size: 16px; }
          .link-box { background: #eef2f7; padding: 12px; border-radius: 6px; word-break: break-all; font-size: 14px; margin-top: 15px; }
          .warning { background: #fff3cd; color: #664d03; padding: 12px 16px; border-radius: 6px; font-size: 14px; margin-top: 20px; border-left: 4px solid #ffc107; }
          .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 13px; color: #6c757d; border-top: 1px solid #e9ecef; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${userName || 'User'}</strong>,</p>
            <p>We received a request to reset the password associated with your account (<code>${toEmail}</code>).</p>
            <p>Please click the button below to reset your password. This link is valid for <strong>${expiryMinutes} minutes</strong>.</p>
            
            <div class="btn-container">
              <a href="${resetUrl}" class="btn" target="_blank">Reset Password</a>
            </div>

            <p>If the button above does not work, copy and paste the following URL into your browser:</p>
            <div class="link-box">
              <a href="${resetUrl}" target="_blank">${resetUrl}</a>
            </div>

            <div class="warning">
              <strong>Security Notice:</strong> If you did not request a password reset, please ignore this email or contact support if you have concerns. Your password will remain unchanged.
            </div>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Password Reset App. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`[Email Service] Password reset email sent to: ${toEmail} (MessageID: ${info.messageId})`);

  if (isEthereal) {
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`[Email Service] Ethereal Email Preview URL: ${previewUrl}`);
    return { success: true, messageId: info.messageId, previewUrl };
  }

  return { success: true, messageId: info.messageId };
};

module.exports = sendResetEmail;
