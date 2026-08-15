import React from 'react';

const LoadingSpinner = ({ text = 'Loading...' }) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <div className="spinner-border text-primary pulse-spinner mb-3" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="text-secondary fw-medium">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
