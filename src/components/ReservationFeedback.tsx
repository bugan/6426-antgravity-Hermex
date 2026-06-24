import React from 'react';
import type { ReserveCarError } from '../types/reservas';
import { BotaoSecundario } from './ui/BotaoSecundario';

interface ReservationFeedbackProps {
  error: ReserveCarError | null;
  onRetry?: () => void;
}

export const ReservationFeedback: React.FC<ReservationFeedbackProps> = ({ error, onRetry }) => {
  if (!error) return null;

  const isRetriable = error.statusCode >= 500 || error.code === 'SERVER_ERROR';

  const getErrorMessage = (err: ReserveCarError) => {
    switch (err.code) {
      case 'CAR_UNAVAILABLE':
        return 'O veículo escolhido não está disponível para o período selecionado. Por favor, tente outras datas.';
      case 'VALIDATION_ERROR':
        return `Erro de validação: ${err.message}`;
      case 'UNAUTHORIZED':
        return 'Você precisa estar conectado para reservar um veículo. Por favor, faça login.';
      case 'FORBIDDEN':
        return 'Esta operação não é permitida para sua conta.';
      case 'IDEMPOTENCY_CONFLICT':
        return 'Conflito de envio: esta solicitação já foi enviada e está sendo processada. Verifique suas reservas.';
      case 'SERVER_ERROR':
      default:
        return 'Ocorreu um erro no servidor ao processar sua reserva. Deseja tentar novamente?';
    }
  };

  return (
    <div className="w-full bg-feedback-negative/10 border border-feedback-negative rounded-xs p-md flex flex-col gap-sm text-left">
      <div className="flex items-start gap-xs">
        <span className="material-icons text-feedback-negative text-heading-xs select-none">
          error
        </span>
        <div className="flex flex-col">
          <span className="font-exo text-body-md font-bold text-feedback-negative">
            Falha na Reserva
          </span>
          <p className="font-inter text-body-sm text-neutral-text mt-xxs">
            {getErrorMessage(error)}
          </p>
        </div>
      </div>

      {isRetriable && onRetry && (
        <BotaoSecundario
          onClick={onRetry}
          icone="sync"
          className="self-end px-md py-xxs text-body-sm"
        >
          Tentar Novamente
        </BotaoSecundario>
      )}
    </div>
  );
};
