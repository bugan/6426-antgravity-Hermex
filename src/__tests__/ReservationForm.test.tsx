import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReservationForm } from '../components/ReservationForm';

const mockVeiculo = {
  id: 'veiculo-123',
  modelo: 'HB20 2024',
  ano: 2024,
  preco_por_dia: 120,
  ar_condicionado: true,
  trava_eletrica: true,
  freio_abs: true,
  direcao_hidraulica: true,
  eletrico: false,
} as any;

describe('ReservationForm', () => {
  it('renders title and input fields correctly', () => {
    render(<ReservationForm veiculo={mockVeiculo} selectedProtection={null} onSubmit={() => {}} />);
    expect(screen.getByText('Resumo da Reserva')).toBeInTheDocument();
    expect(screen.getByLabelText('Data Retirada')).toBeInTheDocument();
    expect(screen.getByLabelText('Data Devolução')).toBeInTheDocument();
  });
});
