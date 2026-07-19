import React from 'react';
import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

interface ErrorBannerProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  message = 'An unexpected error occurred while loading stadium data.',
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="error-banner"
      style={{
        background: 'rgba(239, 68, 68, 0.15)',
        border: '1px solid var(--danger, #ef4444)',
        borderRadius: 'var(--radius-sm, 6px)',
        padding: '1rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        color: 'var(--text-main, #fff)',
        margin: '1rem 0',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <FiAlertCircle size={22} style={{ color: 'var(--danger, #ef4444)', flexShrink: 0 }} aria-hidden="true" />
        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 500 }}>{message}</p>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          className="btn-primary"
          style={{
            background: 'transparent',
            border: '1px solid var(--danger, #ef4444)',
            color: 'var(--danger, #ef4444)',
            padding: '0.4rem 0.85rem',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
          }}
        >
          <FiRefreshCw size={14} aria-hidden="true" /> Retry
        </button>
      )}
    </div>
  );
};
