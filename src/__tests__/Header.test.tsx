import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Header } from '../components/Header/Header';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock useAuth correctly using the relative path from the test directory to the AuthContext
const mockSignOut = vi.fn().mockResolvedValue({ error: null });
let mockUser: any = null;

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    signOut: mockSignOut,
  }),
}));

describe('Header Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = null;
  });

  const renderHeader = (propriedade1?: any) => {
    return render(
      <MemoryRouter>
        <Header propriedade1={propriedade1} />
      </MemoryRouter>
    );
  };

  it('renders deslogado (logged out) state by default when user is null', () => {
    renderHeader();
    
    // Check search input is visible
    expect(screen.getByPlaceholderText('O que você procura?')).toBeInTheDocument();

    // Check desktop buttons
    expect(screen.getByText('Cadastro')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Reservas')).not.toBeInTheDocument();
    expect(screen.queryByText('Meu Perfil')).not.toBeInTheDocument();
  });

  it('renders logado (logged in) state by default when user is active', () => {
    mockUser = { email: 'user@test.com' };
    renderHeader();

    // Check desktop links/buttons for logged-in user
    expect(screen.getByText('Reservas')).toBeInTheDocument();
    expect(screen.getByText('Meu Perfil')).toBeInTheDocument();
    expect(screen.getByText('Sair')).toBeInTheDocument();
    expect(screen.queryByText('Cadastro')).not.toBeInTheDocument();
    expect(screen.queryByText('Login')).not.toBeInTheDocument();
  });

  it('forces desktop logged out view under prop "1920 Deslogado"', () => {
    mockUser = { email: 'user@test.com' }; // active user but forced deslogado
    renderHeader('1920 Deslogado');

    expect(screen.getByText('Cadastro')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Sair')).not.toBeInTheDocument();
  });

  it('forces desktop logged in view under prop "1920 Logado"', () => {
    mockUser = null; // null user but forced logado
    renderHeader('1920 Logado');

    expect(screen.getByText('Reservas')).toBeInTheDocument();
    expect(screen.getByText('Meu Perfil')).toBeInTheDocument();
    expect(screen.getByText('Sair')).toBeInTheDocument();
  });

  it('forces tablet logged out view under prop "768 Deslogado"', () => {
    const { container } = renderHeader('768 Deslogado');

    // Tablet deslogado shows icon buttons with label Cadastro and Login inside the gap-sm wrapper
    const cadastroBtn = container.querySelector('.gap-sm button[aria-label="Cadastro"]');
    const loginBtn = container.querySelector('.gap-sm button[aria-label="Login"]');
    expect(cadastroBtn).toBeInTheDocument();
    expect(loginBtn).toBeInTheDocument();
    expect(screen.queryByText('Reservas')).not.toBeInTheDocument();
  });

  it('forces tablet logged in view under prop "768 Logado"', () => {
    const { container } = renderHeader('768 Logado');

    // Tablet logado shows icon buttons with label Perfil and Sair inside the gap-sm wrapper
    const perfilBtn = container.querySelector('.gap-sm button[aria-label="Perfil"]');
    const sairBtn = container.querySelector('.gap-sm button[aria-label="Sair"]');
    expect(perfilBtn).toBeInTheDocument();
    expect(sairBtn).toBeInTheDocument();
  });

  it('forces mobile logged out view under prop "360 Deslogado"', () => {
    const { container } = renderHeader('360 Deslogado');

    // Mobile deslogado shows mobile auth actions (Login) inside the gap-xs wrapper
    const loginBtn = container.querySelector('.gap-xs button[aria-label="Login"]');
    expect(loginBtn).toBeInTheDocument();
    expect(container.querySelector('.gap-xs button[aria-label="Cadastro"]')).not.toBeInTheDocument();
  });

  it('forces mobile logged in view under prop "360 Logado"', () => {
    const { container } = renderHeader('360 Logado');

    const perfilBtn = container.querySelector('.gap-xs button[aria-label="Perfil"]');
    const sairBtn = container.querySelector('.gap-xs button[aria-label="Sair"]');
    expect(perfilBtn).toBeInTheDocument();
    expect(sairBtn).toBeInTheDocument();
  });

  it('calls signOut and navigates on clicking Sair button in desktop view', async () => {
    renderHeader('1920 Logado');

    const logoutBtn = screen.getByText('Sair');
    await userEvent.click(logoutBtn);

    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('navigates to /perfil on clicking Perfil icon in mobile view', async () => {
    const { container } = renderHeader('360 Logado');

    const perfilBtn = container.querySelector('.gap-xs button[aria-label="Perfil"]');
    expect(perfilBtn).not.toBeNull();
    await userEvent.click(perfilBtn!);

    expect(mockNavigate).toHaveBeenCalledWith('/perfil');
  });

  it('navigates to /auth on clicking Login icon in mobile view', async () => {
    const { container } = renderHeader('360 Deslogado');

    const loginBtn = container.querySelector('.gap-xs button[aria-label="Login"]');
    expect(loginBtn).not.toBeNull();
    await userEvent.click(loginBtn!);

    expect(mockNavigate).toHaveBeenCalledWith('/auth');
  });

  it('navigates on other desktop actions', async () => {
    renderHeader('1920 Deslogado');

    const cadastroBtn = screen.getByText('Cadastro');
    await userEvent.click(cadastroBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/auth');
  });
});
