import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { verifyResetToken, resetPassword } from '../services/api';
import AlertMessage from '../components/AlertMessage';
import LoadingSpinner from '../components/LoadingSpinner';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  // Verification state: 'VERIFYING', 'VALID', 'EXPIRED', 'INVALID'
  const [tokenState, setTokenState] = useState('VERIFYING');
  const [errorMessage, setErrorMessage] = useState('');

  // Form state
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formAlert, setFormAlert] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      if (!token) {
        setTokenState('INVALID');
        setErrorMessage('Password reset token is missing from URL.');
        return;
      }

      setTokenState('VERIFYING');

      const response = await verifyResetToken(token);

      if (response.success && response.status === 'VALID') {
        setTokenState('VALID');
      } else if (response.status === 'EXPIRED') {
        setTokenState('EXPIRED');
        setErrorMessage(response.message || 'Password reset link has expired. Please request a new password reset link.');
      } else {
        setTokenState('INVALID');
        setErrorMessage(response.message || 'Invalid password reset link.');
      }
    };

    checkToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormAlert(null);

    if (!password || !confirmPassword) {
      setFormAlert({ type: 'danger', message: 'Please enter and confirm your new password.' });
      return;
    }

    if (password.length < 6) {
      setFormAlert({ type: 'danger', message: 'New password must be at least 6 characters long.' });
      return;
    }

    if (password !== confirmPassword) {
      setFormAlert({ type: 'danger', message: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);

    const response = await resetPassword(token, password);

    setSubmitting(false);

    if (response.success) {
      setIsSuccess(true);
      setFormAlert({
        type: 'success',
        message: response.message || 'Password reset successfully! You can now log in with your new password.'
      });
    } else {
      setFormAlert({
        type: 'danger',
        message: response.message || 'Failed to reset password. Please try again.'
      });
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card animate-fade-in">
        <div className="auth-card-header">
          <div className="brand-icon">
            <i className="bi bi-shield-lock-fill"></i>
          </div>
          <h2>Reset Password</h2>
          <p>Create a strong, secure new password for your account</p>
        </div>

        <div className="auth-card-body">
          {/* Loading State during Token Verification */}
          {tokenState === 'VERIFYING' && (
            <LoadingSpinner text="Verifying your password reset link..." />
          )}

          {/* Invalid Token Alert */}
          {tokenState === 'INVALID' && (
            <div className="text-center py-3">
              <div className="text-danger mb-3">
                <i className="bi bi-x-circle-fill display-3"></i>
              </div>
              <AlertMessage type="danger" message={errorMessage || 'Invalid password reset link.'} />
              <p className="text-muted small">
                This reset link is invalid, corrupted, or has already been used.
              </p>
              <div className="mt-4">
                <Link to="/forgot-password" className="btn btn-primary w-100 py-2">
                  <i className="bi bi-arrow-counterclockwise me-2"></i> Request New Reset Link
                </Link>
              </div>
            </div>
          )}

          {/* Expired Token Alert */}
          {tokenState === 'EXPIRED' && (
            <div className="text-center py-3">
              <div className="text-warning mb-3">
                <i className="bi bi-clock-history display-3"></i>
              </div>
              <AlertMessage type="warning" message={errorMessage || 'Password reset link has expired. Please request a new password reset link.'} />
              <p className="text-muted small">
                For security reasons, password reset links expire after 15 minutes.
              </p>
              <div className="mt-4">
                <Link to="/forgot-password" className="btn btn-warning text-dark fw-bold w-100 py-2">
                  <i className="bi bi-arrow-repeat me-2"></i> Request a New Reset Link
                </Link>
              </div>
            </div>
          )}

          {/* Valid Token Form */}
          {tokenState === 'VALID' && (
            <>
              <AlertMessage
                type={formAlert?.type}
                message={formAlert?.message}
                onClose={() => setFormAlert(null)}
              />

              {isSuccess ? (
                <div className="text-center py-3">
                  <div className="text-success mb-3">
                    <i className="bi bi-check-circle-fill display-3"></i>
                  </div>
                  <h5 className="fw-bold text-success">Password Updated!</h5>
                  <p className="text-muted small mb-4">
                    Your password has been changed successfully. You can now use your new credentials to sign in.
                  </p>
                  <Link to="/login" className="btn btn-success w-100 py-2 fw-bold">
                    <i className="bi bi-box-arrow-in-right me-2"></i> Proceed to Login
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="newPassword" className="form-label">New Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-secondary"><i className="bi bi-lock"></i></span>
                      <input
                        type="password"
                        className="form-control"
                        id="newPassword"
                        name="newPassword"
                        placeholder="Minimum 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-secondary"><i className="bi bi-shield-check"></i></span>
                      <input
                        type="password"
                        className="form-control"
                        id="confirmPassword"
                        name="confirmPassword"
                        placeholder="Re-enter new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100 py-2 shadow-sm d-flex align-items-center justify-content-center"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Resetting Password...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-lg me-2"></i> Reset Password
                      </>
                    )}
                  </button>
                </form>
              )}
            </>
          )}

          <div className="text-center mt-4 pt-3 border-top">
            <Link to="/login" className="text-secondary small text-decoration-none">
              <i className="bi bi-arrow-left me-1"></i> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
