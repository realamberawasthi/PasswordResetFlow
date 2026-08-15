import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm py-2">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center fw-bold fs-5" to="/">
          <i className="bi bi-shield-lock-fill text-primary me-2 fs-4"></i>
          <span>Password Reset App</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            {user ? (
              <>
                <li className="nav-item">
                  <span className="nav-link text-light fw-medium">
                    <i className="bi bi-person-circle me-1"></i>
                    {user.name}
                  </span>
                </li>
                <li className="nav-item ms-lg-2">
                  <button onClick={onLogout} className="btn btn-outline-light btn-sm rounded-pill px-3">
                    <i className="bi bi-box-arrow-right me-1"></i> Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link
                    className={`nav-link ${location.pathname === '/login' || location.pathname === '/' ? 'active fw-semibold' : ''}`}
                    to="/login"
                  >
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link ${location.pathname === '/register' ? 'active fw-semibold' : ''}`}
                    to="/register"
                  >
                    Register
                  </Link>
                </li>
                <li className="nav-item ms-lg-2">
                  <Link
                    className={`btn btn-primary btn-sm rounded-pill px-3 ${location.pathname === '/forgot-password' ? 'active' : ''}`}
                    to="/forgot-password"
                  >
                    Forgot Password?
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
