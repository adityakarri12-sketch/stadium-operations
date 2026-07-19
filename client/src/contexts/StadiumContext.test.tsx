import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect } from 'vitest';
import { StadiumProvider, useStadium } from './StadiumContext';

const TestComponent = () => {
  const { activeStadiumId, setActiveStadiumId } = useStadium();
  return (
    <div>
      <span data-testid="stadium-id">{activeStadiumId || 'NONE'}</span>
      <button onClick={() => setActiveStadiumId('stadium-123')}>Select Stadium</button>
    </div>
  );
};

describe('StadiumContext', () => {
  it('manages active stadium selection state', () => {
    render(
      <StadiumProvider>
        <TestComponent />
      </StadiumProvider>
    );

    expect(screen.getByTestId('stadium-id')).toHaveTextContent('NONE');

    const button = screen.getByText('Select Stadium');
    fireEvent.click(button);

    expect(screen.getByTestId('stadium-id')).toHaveTextContent('stadium-123');
  });
});
