import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CampoDeSenha } from '../components/ui/CampoDeSenha';

describe('CampoDeSenha', () => {
  it('renders label and input correctly with password type', () => {
    render(<CampoDeSenha label="Senha" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Senha')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');
  });

  it('toggles password visibility when toggle button is clicked', async () => {
    render(<CampoDeSenha label="Senha" value="" onChange={() => {}} />);
    const input = screen.getByLabelText('Senha');
    const button = screen.getByRole('button', { name: 'Mostrar senha' });

    expect(input).toHaveAttribute('type', 'password');

    await userEvent.click(button);
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Ocultar senha' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Ocultar senha' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('displays error message when error is provided', () => {
    render(<CampoDeSenha label="Senha" error="Senha inválida" value="" onChange={() => {}} />);
    expect(screen.getByText('Senha inválida')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
  });

  it('triggers onChange handler when typing', async () => {
    const handleChange = vi.fn();
    render(<CampoDeSenha label="Senha" value="" onChange={handleChange} />);
    const input = screen.getByLabelText('Senha');
    await userEvent.type(input, 'p');
    expect(handleChange).toHaveBeenCalled();
  });
});
