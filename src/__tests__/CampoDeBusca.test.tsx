import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CampoDeBusca } from '../components/CampoDeBusca';

describe('CampoDeBusca', () => {
  it('renders search input with placeholder and value', () => {
    render(<CampoDeBusca value="Carro" />);
    const input = screen.getByPlaceholderText('O que você procura?');
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue('Carro');
  });

  it('renders the search icon text', () => {
    render(<CampoDeBusca />);
    expect(screen.getByText('search')).toBeInTheDocument();
  });

  it('triggers onChange handler when typing', async () => {
    const handleChange = vi.fn();
    render(<CampoDeBusca onChange={handleChange} />);
    const input = screen.getByPlaceholderText('O que você procura?');
    await userEvent.type(input, 'x');
    expect(handleChange).toHaveBeenCalledWith('x');
  });

  it('does not throw when onChange is not provided and user types', async () => {
    render(<CampoDeBusca />);
    const input = screen.getByPlaceholderText('O que você procura?');
    await expect(userEvent.type(input, 'x')).resolves.not.toThrow();
  });
});
