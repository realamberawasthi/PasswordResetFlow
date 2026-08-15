import React from 'react';

/**
 * Reusable Alert Component supporting success, danger/error, warning, info
 * @param {Object} props - { type, message, onClose, icon }
 */
const AlertMessage = ({ type = 'danger', message, onClose, icon }) => {
  if (!message) return null;

  const typeIcons = {
    success: 'bi-check-circle-fill',
    danger: 'bi-exclamation-triangle-fill',
    warning: 'bi-exclamation-circle-fill',
    info: 'bi-info-circle-fill'
  };

  const selectedIcon = icon || typeIcons[type] || typeIcons.danger;

  return (
    <div className={`alert alert-${type} alert-dismissible fade show d-flex align-items-center shadow-sm border-0 mb-3`} role="alert">
      <i className={`bi ${selectedIcon} me-2 fs-5`}></i>
      <div className="flex-grow-1">{message}</div>
      {onClose && (
        <button
          type="button"
          className="btn-close"
          data-bs-dismiss="alert"
          aria-label="Close"
          onClick={onClose}
        ></button>
      )}
    </div>
  );
};

export default AlertMessage;
