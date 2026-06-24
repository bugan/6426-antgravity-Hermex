import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';

describe('Breadcrumbs', () => {
  it('renders a list of breadcrumb items correctly', () => {
    const items = [
      { label: 'Início', to: '/' },
      { label: 'Carros', to: '/carros' },
      { label: 'Detalhes' }
    ];

    render(
      <MemoryRouter>
        <Breadcrumbs items={items} />
      </MemoryRouter>
    );

    // Links should be rendered for items with 'to' except for the last one
    const inicioLink = screen.getByRole('link', { name: 'Início' });
    const carrosLink = screen.getByRole('link', { name: 'Carros' });
    expect(inicioLink).toBeInTheDocument();
    expect(inicioLink).toHaveAttribute('href', '/');
    expect(carrosLink).toBeInTheDocument();
    expect(carrosLink).toHaveAttribute('href', '/carros');

    // Last item should not be a link, it should just be text
    const detalhesText = screen.getByText('Detalhes');
    expect(detalhesText).toBeInTheDocument();
    expect(detalhesText.tagName.toLowerCase()).not.toBe('a');
  });

  it('renders items without link if "to" is not provided', () => {
    const items = [
      { label: 'Início' },
      { label: 'Detalhes' }
    ];

    render(<Breadcrumbs items={items} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Início')).toBeInTheDocument();
    expect(screen.getByText('Detalhes')).toBeInTheDocument();
  });
});
