import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VehicleCard } from '../components/VehicleCard/VehicleCard';
import type { Veiculo } from '../types/veiculo';

// Mock useNavigate from react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('VehicleCard', () => {
  const baseVeiculo: Veiculo = {
    id: 'car-123',
    created_at: '2026-01-01',
    modelo: 'Civic Type R',
    ano: 2024,
    categoria: 'Esportivo',
    transmissao: 'manual',
    preco_por_dia: 450.00,
    placa: 'ABC1D23',
    cor: 'Branco',
    capacidade_passageiros: 5,
    capacidade_malas: 2,
    ar_condicionado: true,
    trava_eletrica: true,
    freio_abs: true,
    direcao_hidraulica: true,
    eletrico: false,
    disponivel: true,
    marca_id: 'marca-1',
    grupo_id: 'grupo-1',
    marcas: {
      nome: 'Honda',
      logo_url: null,
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly with default "lg" size and basic info', () => {
    render(<VehicleCard veiculo={baseVeiculo} />);

    expect(screen.getByText('Civic Type R')).toBeInTheDocument();
    expect(screen.getByText('Honda · 2024')).toBeInTheDocument();
    expect(screen.getByText(/450,00/)).toBeInTheDocument();
    expect(screen.getByText('/diária')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver Detalhes' })).toBeInTheDocument();

    // Check size class
    const cardElement = screen.getByText('Civic Type R').closest('div')?.parentElement;
    expect(cardElement).toHaveClass('w-[360px]');
    expect(cardElement).toHaveClass('p-lg');
  });

  it('renders with "sm" size class when size is specified as sm', () => {
    render(<VehicleCard veiculo={baseVeiculo} size="sm" />);

    const cardElement = screen.getByText('Civic Type R').closest('div')?.parentElement;
    expect(cardElement).toHaveClass('w-[312px]');
    expect(cardElement).toHaveClass('py-md');
    expect(cardElement).toHaveClass('px-lg');
  });

  it('displays the electric tag only when vehicle is electric', () => {
    const { rerender } = render(<VehicleCard veiculo={baseVeiculo} />);
    expect(screen.queryByText('Elétrico')).not.toBeInTheDocument();

    const electricVeiculo = { ...baseVeiculo, eletrico: true };
    rerender(<VehicleCard veiculo={electricVeiculo} />);
    expect(screen.getByText('Elétrico')).toBeInTheDocument();
  });

  it('uses image from vehicle if available, otherwise uses fallback image', () => {
    const { rerender } = render(<VehicleCard veiculo={baseVeiculo} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80');
    expect(img).toHaveAttribute('alt', 'Civic Type R');

    const veiculoWithImg: Veiculo = {
      ...baseVeiculo,
      imagens_veiculo: [{ url: 'https://images.com/my-civic.png', ordem: 1 }],
    };
    rerender(<VehicleCard veiculo={veiculoWithImg} />);
    const updatedImg = screen.getByRole('img');
    expect(updatedImg).toHaveAttribute('src', 'https://images.com/my-civic.png');
  });

  it('renders fallback brand name and no year text if missing in vehicle data', () => {
    const missingInfoVeiculo: Veiculo = {
      ...baseVeiculo,
      marcas: undefined,
      ano: 0, // 0 or falsy values
    };
    render(<VehicleCard veiculo={missingInfoVeiculo} />);
    expect(screen.getByText('Veículo')).toBeInTheDocument();
  });

  it('navigates to vehicle details page on card click', async () => {
    render(<VehicleCard veiculo={baseVeiculo} />);

    // Click on the model text inside the card
    const modelText = screen.getByText('Civic Type R');
    await userEvent.click(modelText);

    expect(mockNavigate).toHaveBeenCalledWith('/carros/car-123');
  });

  it('navigates to vehicle details page and stops propagation on button click', async () => {
    const parentClick = vi.fn();
    render(
      <div onClick={parentClick} data-testid="parent-container">
        <VehicleCard veiculo={baseVeiculo} />
      </div>
    );

    const button = screen.getByRole('button', { name: 'Ver Detalhes' });
    await userEvent.click(button);

    // Navigate called
    expect(mockNavigate).toHaveBeenCalledWith('/carros/car-123');
    // Propagation stopped (parent not clicked)
    expect(parentClick).not.toHaveBeenCalled();
  });
});
