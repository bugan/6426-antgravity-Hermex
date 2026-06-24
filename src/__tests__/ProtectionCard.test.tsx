import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProtectionCard } from '../components/ProtectionCard/ProtectionCard';
import type { PlanoProtecao } from '../types/protecao';

describe('ProtectionCard', () => {
  const mockPlanoBasica: PlanoProtecao = {
    id: 'plan-1',
    nome: 'Básica',
    preco_por_dia: 29.90,
  };

  const mockPlanoPadrao: PlanoProtecao = {
    id: 'plan-2',
    nome: 'Padrão',
    preco_por_dia: 49.90,
  };

  const mockPlanoAvancada: PlanoProtecao = {
    id: 'plan-3',
    nome: 'Avançada',
    preco_por_dia: 89.90,
  };

  it('renders correctly with basic plan details and default unselected state', () => {
    render(<ProtectionCard plano={mockPlanoBasica} />);

    expect(screen.getByText('Básica')).toBeInTheDocument();
    // Check formatted price matches part of BRL layout
    expect(screen.getByText(/29,90/)).toBeInTheDocument();
    expect(screen.getByText('/diária')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeInTheDocument();
  });

  it('renders correct fallback coverages for "Básica" plan', () => {
    render(<ProtectionCard plano={mockPlanoBasica} />);

    expect(screen.getByText('Proteção contra furto')).toBeInTheDocument();
    expect(screen.getByText('Proteção contra incêndio')).toBeInTheDocument();
    expect(screen.getByText('Perda total do veículo')).toBeInTheDocument();
    expect(screen.queryByText('Danos/avarias por colisão')).not.toBeInTheDocument();
  });

  it('renders correct fallback coverages for "Padrão" plan', () => {
    render(<ProtectionCard plano={mockPlanoPadrao} />);

    expect(screen.getByText('Proteção contra furto')).toBeInTheDocument();
    expect(screen.getByText('Proteção contra incêndio')).toBeInTheDocument();
    expect(screen.getByText('Perda total do veículo')).toBeInTheDocument();
    expect(screen.getByText('Danos/avarias por colisão')).toBeInTheDocument();
    expect(screen.getByText('Redução de Coparticipação')).toBeInTheDocument();
    expect(screen.queryByText('Proteção contra Terceiros')).not.toBeInTheDocument();
  });

  it('renders correct fallback coverages for "Avançada" plan', () => {
    render(<ProtectionCard plano={mockPlanoAvancada} />);

    expect(screen.getByText('Proteção contra furto')).toBeInTheDocument();
    expect(screen.getByText('Proteção contra incêndio')).toBeInTheDocument();
    expect(screen.getByText('Perda total do veículo')).toBeInTheDocument();
    expect(screen.getByText('Danos/avarias por colisão')).toBeInTheDocument();
    expect(screen.getByText('Proteção contra roubo')).toBeInTheDocument();
    expect(screen.getByText('Danos a vidros e pneus')).toBeInTheDocument();
    expect(screen.getByText('Proteção contra Terceiros')).toBeInTheDocument();
    expect(screen.getByText('Isenção total de Coparticipação')).toBeInTheDocument();
  });

  it('renders customized coverages from coberturas_plano sorted by order', () => {
    const customPlano: PlanoProtecao = {
      id: 'custom-plan',
      nome: 'Premium Custom',
      preco_por_dia: 120.00,
      coberturas_plano: [
        { descricao: 'Cobertura C', ordem: 3 },
        { descricao: 'Cobertura A', ordem: 1 },
        { descricao: 'Cobertura B', ordem: 2 },
      ]
    };

    render(<ProtectionCard plano={customPlano} />);

    expect(screen.getByText('Premium Custom')).toBeInTheDocument();
    
    // Validate order of render
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Cobertura A');
    expect(items[1]).toHaveTextContent('Cobertura B');
    expect(items[2]).toHaveTextContent('Cobertura C');
  });

  it('renders with "Selecionado" style when selected is true', () => {
    render(<ProtectionCard plano={mockPlanoBasica} selected={true} />);

    expect(screen.getByRole('button', { name: 'Selecionado' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Adicionar' })).not.toBeInTheDocument();
  });

  it('calls onSelect callback with plan ID when button is clicked', async () => {
    const handleSelect = vi.fn();
    render(<ProtectionCard plano={mockPlanoBasica} onSelect={handleSelect} />);

    const button = screen.getByRole('button', { name: 'Adicionar' });
    await userEvent.click(button);

    expect(handleSelect).toHaveBeenCalledTimes(1);
    expect(handleSelect).toHaveBeenCalledWith('plan-1');
  });
});
