import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import { Dropdown } from './Dropdown';

describe('Dropdown Component', () => {
  const options = [
    { id: '1', label: 'United States' },
    { id: '2', label: 'Mexico' },
  ];

  it('renders dropdown select with placeholder or label', () => {
    render(<Dropdown options={options} value="" onChange={vi.fn()} placeholder="Select Country" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('triggers onChange when option is selected', () => {
    const handleChange = vi.fn();
    render(<Dropdown options={options} value="" onChange={handleChange} placeholder="Select Country" />);

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '2' } });

    expect(handleChange).toHaveBeenCalledWith('2');
  });
});
