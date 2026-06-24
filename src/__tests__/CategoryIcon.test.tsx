import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoryIcon } from '../components/CategoryIcon/CategoryIcon';

describe('CategoryIcon', () => {
  it('renders icon and label correctly', () => {
    render(<CategoryIcon icon="directions_car" label="SUV" />);
    expect(screen.getByText('directions_car')).toBeInTheDocument();
    expect(screen.getByText('SUV')).toBeInTheDocument();
  });

  it('renders button disabled by default when no onClick is provided', () => {
    render(<CategoryIcon icon="directions_car" label="SUV" />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveClass('cursor-default');
  });

  it('renders button active with active styles when active is true', () => {
    render(<CategoryIcon icon="directions_car" label="SUV" active={true} />);
    const button = screen.getByRole('button');
    const iconSpan = screen.getByText('directions_car');
    expect(button).toHaveClass('border-primary');
    expect(button).toHaveClass('bg-primary-light/30');
    expect(button).toHaveClass('text-primary-dark');
    expect(iconSpan).toHaveClass('text-primary');
  });

  it('renders button inactive with default styles when active is false', () => {
    render(<CategoryIcon icon="directions_car" label="SUV" active={false} />);
    const button = screen.getByRole('button');
    const iconSpan = screen.getByText('directions_car');
    expect(button).toHaveClass('border-neutral-details');
    expect(button).toHaveClass('text-neutral-text');
    expect(iconSpan).toHaveClass('text-neutral-text');
  });

  it('triggers onClick handler when clicked if onClick is provided', async () => {
    const handleClick = vi.fn();
    render(<CategoryIcon icon="directions_car" label="SUV" onClick={handleClick} />);
    const button = screen.getByRole('button');
    expect(button).not.toBeDisabled();
    expect(button).toHaveClass('cursor-pointer');
    await userEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
