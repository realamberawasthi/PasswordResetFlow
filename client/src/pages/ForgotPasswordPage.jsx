import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../services/api';
import AlertMessage from '../components/AlertMessage';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);
    setPreviewUrl(null);

    if (!email) {
      setAlert({ type: 'danger', message: 'Please enter your registered email address.' });
      return;
    }

    setLoading(true);

    const result = await forgotPassword(email);

    setLoading(false);

    if (result.success) {
      setAlert({
        type: 'success',
        message: result.message || 'Password reset link has been sent to your email.'
      });
      if (result.previewUrl) {
        setPreviewUrl(result.previewUrl);
      }
    } else {
      setAlert({
        type: 'danger',
        message: result.message || 'User with this email does not exist.'
      });
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card animate-fade-in">
        <div className="auth-card-header">
          <div className="brand-icon">
            <i className="bi bi-key-fill"></i>
          </div>
          <h2>Forgot Password?</h2>
          <p>Enter your registered email address to receive a secure password reset link.</p>
        </div>

        <div className="auth-card-body">
          <AlertMessage
            type={alert?.type}
            message={alert?.message}
            onClose={() => setAlert(null)}
          />

          {previewUrl && (
            <div className="alert alert-info border-0 shadow-sm mb-3">
              <div className="d-flex align-items-center mb-2">
                <i className="bi bi-envelope-open-fill me-2 fs-5"></i>
                <strong className="small">Ethereal Email Preview Link (Local Dev Mode)</strong>
              </div>
              <p className="small mb-2 text-muted">
                Since local development is running without a live SMTP provider, your test email was captured by Ethereal:
              </p>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-primary w-100 fw-bold"
              >
                <i className="bi bi-box-arrow-up-right me-1"></i> Open Ethereal Email Preview
              </a>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <label htmlFor="email" className="form-label">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-light text-secondary"><i className="bi bi-envelope"></i></span>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 shadow-sm d-flex align-items-center justify-content-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Sending Reset Link...
                </>
              ) : (
                <>
                  <i className="bi bi-send-fill me-2"></i> Send Reset Link
                </>
              )}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <p className="text-secondary mb-0 small">
              Remembered your password?{' '}
              <Link to="/login" className="text-primary fw-bold text-decoration-none">
                Back to Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
