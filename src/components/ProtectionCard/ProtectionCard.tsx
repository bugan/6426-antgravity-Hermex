import React from 'react';
import type { PlanoProtecao } from '../../types/protecao';
import { BotaoPrimario } from '../ui/BotaoPrimario';

interface ProtectionCardProps {
  plano: PlanoProtecao;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

export const ProtectionCard: React.FC<ProtectionCardProps> = ({
  plano,
  selected = false,
  onSelect,
}) => {
  // Fallback covers in case they are not loaded from the database
  const getFallbackCoberturas = (nome: string) => {
    switch (nome) {
      case 'Básica':
        return [
          { descricao: 'Proteção contra furto', ordem: 1 },
          { descricao: 'Proteção contra incêndio', ordem: 2 },
          { descricao: 'Perda total do veículo', ordem: 3 },
        ];
      case 'Padrão':
        return [
          { descricao: 'Proteção contra furto', ordem: 1 },
          { descricao: 'Proteção contra incêndio', ordem: 2 },
          { descricao: 'Perda total do veículo', ordem: 3 },
          { descricao: 'Danos/avarias por colisão', ordem: 4 },
          { descricao: 'Redução de Coparticipação', ordem: 5 },
        ];
      case 'Avançada':
      default:
        return [
          { descricao: 'Proteção contra furto', ordem: 1 },
          { descricao: 'Proteção contra incêndio', ordem: 2 },
          { descricao: 'Perda total do veículo', ordem: 3 },
          { descricao: 'Danos/avarias por colisão', ordem: 4 },
          { descricao: 'Proteção contra roubo', ordem: 5 },
          { descricao: 'Danos a vidros e pneus', ordem: 6 },
          { descricao: 'Proteção contra Terceiros', ordem: 7 },
          { descricao: 'Isenção total de Coparticipação', ordem: 8 },
        ];
    }
  };

  const coberturas = (plano.coberturas_plano && plano.coberturas_plano.length > 0)
    ? [...plano.coberturas_plano].sort((a, b) => a.ordem - b.ordem)
    : getFallbackCoberturas(plano.nome);

  const formatPreco = (preco: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(preco);
  };

  const minHeightClass = plano.nome === 'Básica' 
    ? 'min-h-[225px]' 
    : plano.nome === 'Padrão' 
      ? 'min-h-[273px]' 
      : 'min-h-[321px]';

  return (
    <div
      className={`
        w-[336px] ${minHeightClass} p-md bg-white border rounded-xs shadow-elevation-1
        flex flex-col justify-between text-left gap-md transition-all duration-300
        ${selected ? 'border-primary ring-2 ring-primary/20' : 'border-neutral-details'}
      `}
    >
      <div className="flex flex-col gap-xs">
        {/* Nome do plano */}
        <h3 className="font-exo text-heading-xs text-neutral-black font-bold">
          {plano.nome}
        </h3>

        {/* Lista de coberturas */}
        <ul className="list-none flex flex-col gap-xxs">
          {coberturas.map((cob, idx) => (
            <li key={idx} className="flex items-center gap-xxs font-inter text-body-sm text-neutral-text">
              <span className="material-icons text-feedback-positive text-body-md select-none">
                check
              </span>
              <span>{cob.descricao}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-xs mt-sm">
        {/* Preço */}
        <div className="flex items-baseline gap-xxs">
          <span className="font-exo text-heading-xs text-neutral-black font-bold">
            {formatPreco(Number(plano.preco_por_dia))}
          </span>
          <span className="font-inter text-body-lg text-neutral-text">
            /diária
          </span>
        </div>

        {/* Botão de Ação */}
        <BotaoPrimario
          onClick={() => onSelect && onSelect(plano.id)}
          className={`w-full ${selected ? 'bg-secondary hover:bg-secondary-dark text-white' : ''}`}
        >
          {selected ? 'Selecionado' : 'Adicionar'}
        </BotaoPrimario>
      </div>
    </div>
  );
};
