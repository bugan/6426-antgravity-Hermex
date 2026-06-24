import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BotaoPrimario } from '../components/ui/BotaoPrimario';

describe('BotaoPrimario', () => {
  it('renders children correctly', () => {
    render(<BotaoPrimario>Clique aqui</BotaoPrimario>);
    expect(screen.getByText('Clique aqui')).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = vi.fn();
    render(<BotaoPrimario onClick={handleClick}>Clique aqui</BotaoPrimario>);
    await userEvent.click(screen.getByText('Clique aqui'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when disabled prop is true', () => {
    render(<BotaoPrimario disabled>Clique aqui</BotaoPrimario>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
