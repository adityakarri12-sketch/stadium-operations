import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { DashboardView } from './DashboardView';
import { HelmetProvider } from 'react-helmet-async';

vi.mock('../components/Dashboard', () => ({
  Dashboard: () => <div data-testid="dashboard-component">Dashboard Telemetry Loaded</div>,
}));

describe('DashboardView Page', () => {
  it('renders live dashboard page header and dashboard component', () => {
    render(
      <HelmetProvider>
        <DashboardView />
      </HelmetProvider>
    );

    expect(screen.getByText('Live Stadium Dashboard')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-component')).toBeInTheDocument();
  });
});
