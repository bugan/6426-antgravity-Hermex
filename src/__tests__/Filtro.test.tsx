import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Filtro } from '../components/ui/Filtro';

describe('Filtro', () => {
  it('renders label correctly', () => {
    render(<Filtro label="SUV" />);
    expect(screen.getByText('SUV')).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = vi.fn();
    render(<Filtro label="SUV" onClick={handleClick} />);
    await userEvent.click(screen.getByText('SUV'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies active classes when active is true', () => {
    const { container } = render(<Filtro label="SUV" active />);
    expect(container.firstChild).toHaveClass('bg-secondary');
    expect(container.firstChild).toHaveClass('text-white');
  });

  it('applies inactive classes when active is false', () => {
    const { container } = render(<Filtro label="SUV" active={false} />);
    expect(container.firstChild).toHaveClass('bg-white');
    expect(container.firstChild).toHaveClass('text-neutral-text');
  });
});
