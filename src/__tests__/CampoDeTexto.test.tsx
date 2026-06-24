import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CampoDeTexto } from '../components/ui/CampoDeTexto';

describe('CampoDeTexto', () => {
  it('renders label and input correctly', () => {
    render(<CampoDeTexto label="Nome" placeholder="Digite seu nome" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Nome')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Digite seu nome')).toBeInTheDocument();
  });

  it('displays error message when error is provided', () => {
    render(<CampoDeTexto label="Nome" error="Nome é obrigatório" value="" onChange={() => {}} />);
    expect(screen.getByText('Nome é obrigatório')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('triggers onChange handler when typing', async () => {
    const handleChange = vi.fn();
    render(<CampoDeTexto label="Nome" value="" onChange={handleChange} />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'a');
    expect(handleChange).toHaveBeenCalled();
  });
});
