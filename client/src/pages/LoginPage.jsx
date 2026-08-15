import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginUser } from '../services/api';
import AlertMessage from '../components/AlertMessage';

const LoginPage = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(
    location.state?.message ? { type: 'success', message: location.state.message } : null
  );

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (!formData.email || !formData.password) {
      setAlert({ type: 'danger', message: 'Please enter both email and password.' });
      return;
    }

    setLoading(true);

    const result = await loginUser(formData);

    setLoading(false);

    if (result.success) {
      setAlert({ type: 'success', message: result.message || 'Login successful!' });
      if (onLoginSuccess) {
        onLoginSuccess(result.user);
      }
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } else {
      setAlert({ type: 'danger', message: result.message || 'Invalid credentials.' });
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card animate-fade-in">
        <div className="auth-card-header">
          <div className="brand-icon">
            <i className="bi bi-box-arrow-in-right"></i>
          </div>
          <h2>Welcome Back</h2>
          <p>Please enter your details to sign in</p>
        </div>

        <div className="auth-card-body">
          <AlertMessage
            type={alert?.type}
            message={alert?.message}
            onClose={() => setAlert(null)}
          />

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-light text-secondary"><i className="bi bi-envelope"></i></span>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label htmlFor="password" className="form-label mb-0">Password</label>
                <Link to="/forgot-password" className="text-decoration-none small text-primary fw-medium">
                  Forgot Password?
                </Link>
              </div>
              <div className="input-group">
                <span className="input-group-text bg-light text-secondary"><i className="bi bi-lock"></i></span>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 mt-2 shadow-sm d-flex align-items-center justify-content-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Logging in...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2"></i> Sign In
                </>
              )}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <p className="text-secondary mb-0 small">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary fw-bold text-decoration-none">
                Create one now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
