import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Veiculo } from '../../types/veiculo';
import { BotaoPrimario } from '../ui/BotaoPrimario';

interface VehicleCardProps {
  veiculo: Veiculo;
  size?: 'lg' | 'sm';
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ veiculo, size = 'lg' }) => {
  const navigate = useNavigate();
  const isLarge = size === 'lg';

  const imagemUrl = veiculo.imagens_veiculo?.[0]?.url || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80';
  const marcaNome = veiculo.marcas?.nome || 'Veículo';
  const anoTexto = veiculo.ano ? ` · ${veiculo.ano}` : '';

  const formatPreco = (preco: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(preco);
  };

  return (
    <div
      onClick={() => navigate(`/carros/${veiculo.id}`)}
      className={`
        bg-white rounded-xs shadow-elevation-2 border border-transparent 
        hover:border-primary-light transition-all duration-300 cursor-pointer
        flex flex-col text-left gap-md select-none
        ${isLarge 
          ? 'w-[360px] p-lg' 
          : 'w-[312px] py-md px-lg'
        }
      `}
    >
      {/* Imagem Container */}
      <div className="w-full h-[160px] bg-[#E7E7E7] rounded-xs overflow-hidden flex items-center justify-center relative">
        <img
          src={imagemUrl}
          alt={veiculo.modelo}
          className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {veiculo.eletrico && (
          <span className="absolute top-xs right-xs bg-secondary text-white font-inter text-body-xs font-semibold px-xs py-xxs rounded-xs flex items-center gap-xxs">
            <span className="material-icons text-body-sm text-primary">bolt</span>
            <span>Elétrico</span>
          </span>
        )}
      </div>

      {/* Info Block */}
      <div className="flex flex-col gap-xxs flex-1">
        <h3 className="font-inter text-body-lg text-neutral-black font-semibold line-clamp-2 min-h-[48px] leading-tight">
          {veiculo.modelo}
        </h3>
        <p className="font-inter text-body-md text-neutral-text opacity-95">
          {marcaNome}{anoTexto}
        </p>
      </div>

      {/* Price Block */}
      <div className="flex items-baseline gap-xxs">
        <span className="font-exo text-heading-xs text-neutral-black font-bold">
          {formatPreco(Number(veiculo.preco_por_dia))}
        </span>
        <span className="font-inter text-body-md text-neutral-text font-normal">
          /diária
        </span>
      </div>

      {/* Action Button */}
      <BotaoPrimario
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/carros/${veiculo.id}`);
        }}
        className="w-full"
      >
        Ver Detalhes
      </BotaoPrimario>
    </div>
  );
};
