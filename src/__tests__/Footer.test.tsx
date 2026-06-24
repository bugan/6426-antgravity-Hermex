import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Footer } from '../components/Footer/Footer';

describe('Footer', () => {
  it('renders brand logo and description', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );
    expect(screen.getByRole('link', { name: /HERMEX/i })).toBeInTheDocument();
    expect(screen.getByText(/Aluguel de veículos simplificado/i)).toBeInTheDocument();
  });

  it('renders all section headers and their links', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    // Section 1: Empresa
    expect(screen.getByText('Empresa')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sobre Nós' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Carreiras' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Imprensa' })).toBeInTheDocument();

    // Section 2: Termos e Ajuda
    expect(screen.getByText('Termos e Ajuda')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contrato de Locação' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Políticas de Privacidade' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'FAQ' })).toBeInTheDocument();
  });

  it('renders contact section with phone and email', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );
    expect(screen.getByText('Contato')).toBeInTheDocument();
    expect(screen.getByText('0800 555 4321')).toBeInTheDocument();
    expect(screen.getByText('contato@hermex.com')).toBeInTheDocument();
  });

  it('renders copyright info with the current year', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );
    const currentYear = new Date().getFullYear();
    expect(screen.getByText(new RegExp(currentYear.toString()))).toBeInTheDocument();
    expect(screen.getByText(/Hermex Brasil S.A. Todos os direitos reservados. CNPJ 12.345.678\/0001-99/)).toBeInTheDocument();
  });
});
