import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BotaoSecundario } from '../components/ui/BotaoSecundario';

describe('BotaoSecundario', () => {
  it('renders children correctly', () => {
    render(<BotaoSecundario>Confirmar</BotaoSecundario>);
    expect(screen.getByText('Confirmar')).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = vi.fn();
    render(<BotaoSecundario onClick={handleClick}>Confirmar</BotaoSecundario>);
    await userEvent.click(screen.getByText('Confirmar'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when disabled prop is true', () => {
    render(<BotaoSecundario disabled>Confirmar</BotaoSecundario>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('displays loading spinner when loading is true', () => {
    render(<BotaoSecundario loading>Confirmar</BotaoSecundario>);
    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByText('sync')).toBeInTheDocument();
  });

  it('renders icon when icone prop is provided', () => {
    render(<BotaoSecundario icone="check">Confirmar</BotaoSecundario>);
    expect(screen.getByText('check')).toBeInTheDocument();
  });
});
