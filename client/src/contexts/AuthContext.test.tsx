import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';

const TestComponent = () => {
  const { isAuthenticated, login, logout, userProfile, updateUserProfile } = useAuth();
  return (
    <div>
      <span data-testid="auth-status">{isAuthenticated ? 'LOGGED_IN' : 'LOGGED_OUT'}</span>
      <span data-testid="user-name">{userProfile.name}</span>
      <button onClick={() => login('1234')}>Login</button>
      <button onClick={logout}>Logout</button>
      <button onClick={() => updateUserProfile({ ...userProfile, name: 'Jane Doe' })}>Update Name</button>
    </div>
  );
};

describe('AuthContext', () => {
  it('provides authentication state and handles login/logout', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-status')).toHaveTextContent('LOGGED_OUT');

    const loginBtn = screen.getByText('Login');
    await act(async () => {
      loginBtn.click();
    });

    const logoutBtn = screen.getByText('Logout');
    act(() => {
      logoutBtn.click();
    });
    expect(screen.getByTestId('auth-status')).toHaveTextContent('LOGGED_OUT');
  });
});
