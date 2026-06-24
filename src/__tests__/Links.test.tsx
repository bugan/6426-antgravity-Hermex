import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Links } from '../components/ui/Links';

describe('Links', () => {
  it('renders external anchor link when href is provided without to', () => {
    render(<Links href="https://example.com">Site Externo</Links>);
    const linkElement = screen.getByRole('link', { name: 'Site Externo' });
    expect(linkElement).toBeInTheDocument();
    expect(linkElement).toHaveAttribute('href', 'https://example.com');
  });

  it('renders router link when to is provided', () => {
    render(
      <MemoryRouter>
        <Links to="/carros">Frota</Links>
      </MemoryRouter>
    );
    const linkElement = screen.getByRole('link', { name: 'Frota' });
    expect(linkElement).toBeInTheDocument();
    expect(linkElement).toHaveAttribute('href', '/carros');
  });
});
