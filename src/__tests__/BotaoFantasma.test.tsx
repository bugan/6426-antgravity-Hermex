import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BotaoFantasma } from '../components/ui/BotaoFantasma';

describe('BotaoFantasma', () => {
  it('renders children correctly', () => {
    render(<BotaoFantasma>Cancelar</BotaoFantasma>);
    expect(screen.getByText('Cancelar')).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = vi.fn();
    render(<BotaoFantasma onClick={handleClick}>Cancelar</BotaoFantasma>);
    await userEvent.click(screen.getByText('Cancelar'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders icon when icone prop is provided', () => {
    render(<BotaoFantasma icone="close">Cancelar</BotaoFantasma>);
    expect(screen.getByText('close')).toBeInTheDocument();
  });

  it('applies small size class when size is sm', () => {
    const { container } = render(<BotaoFantasma size="sm">Cancelar</BotaoFantasma>);
    expect(container.firstChild).toHaveClass('flex-col');
  });

  it('applies medium size class by default', () => {
    const { container } = render(<BotaoFantasma>Cancelar</BotaoFantasma>);
    expect(container.firstChild).toHaveClass('flex-row');
  });
});
