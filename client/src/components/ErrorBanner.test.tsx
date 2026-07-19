import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { ErrorBanner } from './ErrorBanner';

describe('ErrorBanner Component', () => {
  it('renders alert message role', () => {
    render(<ErrorBanner message="Connection lost" />);
    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(screen.getByText('Connection lost')).toBeInTheDocument();
  });

  it('renders retry button and handles click', () => {
    const handleRetry = vi.fn();
    render(<ErrorBanner message="Failed to load" onRetry={handleRetry} />);
    const button = screen.getByRole('button', { name: /retry/i });
    fireEvent.click(button);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });
});
