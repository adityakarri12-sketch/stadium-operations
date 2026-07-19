import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { Home } from './Home';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: false }),
}));

describe('Home Page', () => {
  it('renders landing hero header and secure access CTA', () => {
    render(
      <HelmetProvider>
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      </HelmetProvider>
    );

    expect(screen.getByText('FIFA World Cup 2026™')).toBeInTheDocument();
    expect(screen.getByText('Smart Stadium Intelligence')).toBeInTheDocument();
    expect(screen.getByText('Secure Access')).toBeInTheDocument();
  });
});
