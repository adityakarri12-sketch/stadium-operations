import React from 'react';
import { FiInbox } from 'react-icons/fi';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No Data Available',
  description = 'There is currently no information to display for this view.',
  icon = <FiInbox size={40} className="text-muted" aria-hidden="true" />,
  action,
}) => {
  return (
    <div
      className="glass-panel empty-state"
      style={{
        padding: '3rem 2rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
      }}
      role="region"
      aria-label="Empty state notice"
    >
      <div style={{ opacity: 0.6 }}>{icon}</div>
      <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>{title}</h3>
      <p className="text-muted" style={{ margin: 0, fontSize: '0.9rem', maxWidth: '400px', lineHeight: '1.5' }}>
        {description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="btn-primary"
          style={{ marginTop: '0.5rem', padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
