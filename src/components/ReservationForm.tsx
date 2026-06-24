import React, { useState, useEffect } from 'react';
import type { Veiculo } from '../types/veiculo';
import type { PlanoProtecao } from '../types/protecao';
import type { ReservationFormValues, ReservationFormErrors } from '../types/reservas';
import { CampoDeTexto } from './ui/CampoDeTexto';
import { BotaoPrimario } from './ui/BotaoPrimario';

interface ReservationFormProps {
  veiculo: Veiculo;
  selectedProtection: PlanoProtecao | null;
  onSubmit: (values: ReservationFormValues) => void;
  loading?: boolean;
}

export const ReservationForm: React.FC<ReservationFormProps> = ({
  veiculo,
  selectedProtection,
  onSubmit,
  loading = false,
}) => {
  // Set default dates: today and tomorrow
  const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getTomorrowString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const [pickupDate, setPickupDate] = useState(getTodayString());
  const [pickupTime, setPickupTime] = useState('12:00');
  const [returnDate, setReturnDate] = useState(getTomorrowString());
  const [returnTime, setReturnTime] = useState('12:00');

  const [errors, setErrors] = useState<ReservationFormErrors>({});
  const [diarias, setDiarias] = useState(0);
  const [custoVeiculo, setCustoVeiculo] = useState(0);
  const [custoProtecao, setCustoProtecao] = useState(0);
  const [total, setTotal] = useState(0);

  const horas = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

  useEffect(() => {
    // Calculate live pricing and validate periods
    const pDate = new Date(`${pickupDate}T${pickupTime}`);
    const rDate = new Date(`${returnDate}T${returnTime}`);
    const now = new Date();

    const tempErrors: ReservationFormErrors = {};

    if (isNaN(pDate.getTime()) || isNaN(rDate.getTime())) {
      setDiarias(0);
      return;
    }

    // Validation 1: Min date is today (with 5 minute buffer)
    if (pDate.getTime() < now.getTime() - 5 * 60 * 1000) {
      tempErrors.pickupDate = 'A data de retirada não pode ser no passado';
    }

    const diffMs = rDate.getTime() - pDate.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    if (diffHours <= 0) {
      tempErrors.returnDate = 'A data de devolução deve ser após a de retirada';
    } else if (diffHours < 1) {
      tempErrors.period = 'A duração mínima da locação é de 1 hora';
    } else if (diffHours > 30 * 24) {
      tempErrors.period = 'A duração máxima da locação é de 30 dias';
    }

    setErrors(tempErrors);

    if (Object.keys(tempErrors).length === 0 && diffHours > 0) {
      // Calculate diárias: ceil (difference in hours / 24)
      const calculatedDiarias = Math.ceil(diffHours / 24);
      setDiarias(calculatedDiarias);
      
      const vCost = calculatedDiarias * Number(veiculo.preco_por_dia);
      const pCost = selectedProtection ? calculatedDiarias * Number(selectedProtection.preco_por_dia) : 0;
      
      setCustoVeiculo(vCost);
      setCustoProtecao(pCost);
      setTotal(vCost + pCost);
    } else {
      setDiarias(0);
      setCustoVeiculo(0);
      setCustoProtecao(0);
      setTotal(0);
    }
  }, [pickupDate, pickupTime, returnDate, returnTime, veiculo, selectedProtection]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(errors).length === 0 && diarias > 0) {
      onSubmit({
        pickupDate,
        pickupTime,
        returnDate,
        returnTime,
      });
    }
  };

  const formatPreco = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-modal shadow-elevation-2 p-md flex flex-col gap-md border border-neutral-details w-full text-left"
    >
      <h3 className="font-exo text-heading-xs text-neutral-black font-bold">
        Resumo da Reserva
      </h3>

      {/* Retirada */}
      <div className="grid grid-cols-2 gap-sm">
        <CampoDeTexto
          label="Data Retirada"
          type="date"
          value={pickupDate}
          onChange={(e) => setPickupDate(e.target.value)}
          error={errors.pickupDate}
          required
        />
        <div className="flex flex-col gap-xxs">
          <label className="font-inter text-body-md text-neutral-text">Hora Retirada</label>
          <select
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            className="w-full px-md py-[12px] bg-white border border-neutral-text rounded-xs font-inter text-body-md text-neutral-black focus:outline-none focus:ring-1 focus:ring-color-focus"
          >
            {horas.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Devolução */}
      <div className="grid grid-cols-2 gap-sm">
        <CampoDeTexto
          label="Data Devolução"
          type="date"
          value={returnDate}
          onChange={(e) => setReturnDate(e.target.value)}
          error={errors.returnDate}
          required
        />
        <div className="flex flex-col gap-xxs">
          <label className="font-inter text-body-md text-neutral-text">Hora Devolução</label>
          <select
            value={returnTime}
            onChange={(e) => setReturnTime(e.target.value)}
            className="w-full px-md py-[12px] bg-white border border-neutral-text rounded-xs font-inter text-body-md text-neutral-black focus:outline-none focus:ring-1 focus:ring-color-focus"
          >
            {horas.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>
      </div>

      {errors.period && (
        <span className="font-inter text-body-xs text-feedback-negative font-medium">
          {errors.period}
        </span>
      )}

      {/* Live Calculator Summary */}
      {diarias > 0 && (
        <div className="flex flex-col gap-xs border-t border-neutral-divisor pt-md mt-xs">
          <div className="flex justify-between font-inter text-body-md text-neutral-text">
            <span>Diárias do veículo ({diarias}x)</span>
            <span>{formatPreco(custoVeiculo)}</span>
          </div>
          {selectedProtection && (
            <div className="flex justify-between font-inter text-body-md text-neutral-text">
              <span>Proteção ({selectedProtection.nome})</span>
              <span>{formatPreco(custoProtecao)}</span>
            </div>
          )}
          <div className="flex justify-between items-baseline border-t border-neutral-divisor pt-sm mt-xs">
            <span className="font-inter text-body-lg text-neutral-black font-semibold">Total estimado</span>
            <span className="font-exo text-heading-xs text-primary font-bold">
              {formatPreco(total)}
            </span>
          </div>
        </div>
      )}

      <BotaoPrimario
        type="submit"
        disabled={diarias === 0 || Object.keys(errors).length > 0}
        loading={loading}
        className="w-full mt-sm"
      >
        Prosseguir para Reserva
      </BotaoPrimario>
    </form>
  );
};
