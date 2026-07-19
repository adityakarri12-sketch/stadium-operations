import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState Component', () => {
  it('renders title and description', () => {
    render(<EmptyState title="No Facilities" description="No facilities match current filter" />);
    expect(screen.getByText('No Facilities')).toBeInTheDocument();
    expect(screen.getByText('No facilities match current filter')).toBeInTheDocument();
  });

  it('triggers action callback when button is clicked', () => {
    const handleAction = vi.fn();
    render(<EmptyState title="Empty" action={{ label: 'Reset Filter', onClick: handleAction }} />);
    const button = screen.getByText('Reset Filter');
    fireEvent.click(button);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });
});
