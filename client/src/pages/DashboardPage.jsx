import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const DashboardPage = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    if (onLogout) onLogout();
    navigate('/login');
  };

  return (
    <div className="container py-5 animate-fade-in">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
            <div className="card-header bg-primary text-white p-4 text-center">
              <i className="bi bi-person-check-fill display-4 mb-2 d-block"></i>
              <h3 className="fw-bold mb-1">Welcome, {user?.name || 'User'}!</h3>
              <p className="mb-0 text-white-50">You have successfully authenticated</p>
            </div>
            <div className="card-body p-4 text-center">
              <div className="alert alert-success border-0 shadow-sm mb-4">
                <i className="bi bi-shield-check me-2"></i>
                <strong>Security Verified:</strong> Your account password and email details are safely managed.
              </div>

              <div className="text-start bg-light p-3 rounded-3 mb-4">
                <p className="mb-2"><strong>Account Information:</strong></p>
                <ul className="list-unstyled mb-0 small text-secondary">
                  <li className="mb-1"><strong>Name:</strong> {user?.name}</li>
                  <li className="mb-1"><strong>Email:</strong> {user?.email}</li>
                  <li><strong>Status:</strong> Active & Verified</li>
                </ul>
              </div>

              <div className="d-grid gap-2">
                <button onClick={handleLogoutClick} className="btn btn-outline-danger py-2 fw-semibold">
                  <i className="bi bi-box-arrow-right me-2"></i> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
