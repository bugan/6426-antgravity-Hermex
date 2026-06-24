import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReservationFeedback } from '../components/ReservationFeedback';
import type { ReserveCarError } from '../types/reservas';

describe('ReservationFeedback', () => {
  it('returns null and renders nothing when error is null', () => {
    const { container } = render(<ReservationFeedback error={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders correctly for CAR_UNAVAILABLE error', () => {
    const error: ReserveCarError = {
      code: 'CAR_UNAVAILABLE',
      message: 'Car not available',
      statusCode: 409,
    };

    render(<ReservationFeedback error={error} />);
    
    expect(screen.getByText('Falha na Reserva')).toBeInTheDocument();
    expect(
      screen.getByText('O veículo escolhido não está disponível para o período selecionado. Por favor, tente outras datas.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /tentar novamente/i })).not.toBeInTheDocument();
  });

  it('renders correctly for VALIDATION_ERROR error', () => {
    const error: ReserveCarError = {
      code: 'VALIDATION_ERROR',
      message: 'Data de retirada inválida',
      statusCode: 400,
    };

    render(<ReservationFeedback error={error} />);
    
    expect(screen.getByText('Erro de validação: Data de retirada inválida')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /tentar novamente/i })).not.toBeInTheDocument();
  });

  it('renders correctly for UNAUTHORIZED error', () => {
    const error: ReserveCarError = {
      code: 'UNAUTHORIZED',
      message: 'Unauthorized',
      statusCode: 401,
    };

    render(<ReservationFeedback error={error} />);
    
    expect(
      screen.getByText('Você precisa estar conectado para reservar um veículo. Por favor, faça login.')
    ).toBeInTheDocument();
  });

  it('renders correctly for FORBIDDEN error', () => {
    const error: ReserveCarError = {
      code: 'FORBIDDEN',
      message: 'Forbidden',
      statusCode: 403,
    };

    render(<ReservationFeedback error={error} />);
    
    expect(
      screen.getByText('Esta operação não é permitida para sua conta.')
    ).toBeInTheDocument();
  });

  it('renders correctly for IDEMPOTENCY_CONFLICT error', () => {
    const error: ReserveCarError = {
      code: 'IDEMPOTENCY_CONFLICT',
      message: 'Conflict',
      statusCode: 422,
    };

    render(<ReservationFeedback error={error} />);
    
    expect(
      screen.getByText('Conflito de envio: esta solicitação já foi enviada e está sendo processada. Verifique suas reservas.')
    ).toBeInTheDocument();
  });

  it('renders correctly for SERVER_ERROR or fallback error', () => {
    const error: ReserveCarError = {
      code: 'SERVER_ERROR',
      message: 'Internal server error',
      statusCode: 500,
    };

    render(<ReservationFeedback error={error} />);
    
    expect(
      screen.getByText('Ocorreu um erro no servidor ao processar sua reserva. Deseja tentar novamente?')
    ).toBeInTheDocument();
  });

  it('renders "Tentar Novamente" button and triggers callback when error is retriable and onRetry is provided', async () => {
    const error: ReserveCarError = {
      code: 'SERVER_ERROR',
      message: 'Internal server error',
      statusCode: 500,
    };
    const handleRetry = vi.fn();

    render(<ReservationFeedback error={error} onRetry={handleRetry} />);
    
    const retryBtn = screen.getByRole('button', { name: /tentar novamente/i });
    expect(retryBtn).toBeInTheDocument();

    await userEvent.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it('renders "Tentar Novamente" button if statusCode >= 500, even if code is not SERVER_ERROR', async () => {
    const error: ReserveCarError = {
      code: 'VALIDATION_ERROR', // e.g. code is different but status is 503
      message: 'Service Unavailable',
      statusCode: 503,
    };
    const handleRetry = vi.fn();

    render(<ReservationFeedback error={error} onRetry={handleRetry} />);
    
    const retryBtn = screen.getByRole('button', { name: /tentar novamente/i });
    expect(retryBtn).toBeInTheDocument();

    await userEvent.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it('does NOT render "Tentar Novamente" button if error is retriable but onRetry is not provided', () => {
    const error: ReserveCarError = {
      code: 'SERVER_ERROR',
      message: 'Internal server error',
      statusCode: 500,
    };

    render(<ReservationFeedback error={error} />);
    expect(screen.queryByRole('button', { name: /tentar novamente/i })).not.toBeInTheDocument();
  });

  it('does NOT render "Tentar Novamente" button if error is NOT retriable (statusCode < 500 and not SERVER_ERROR) even if onRetry is provided', () => {
    const error: ReserveCarError = {
      code: 'CAR_UNAVAILABLE',
      message: 'Car not available',
      statusCode: 409,
    };
    const handleRetry = vi.fn();

    render(<ReservationFeedback error={error} onRetry={handleRetry} />);
    expect(screen.queryByRole('button', { name: /tentar novamente/i })).not.toBeInTheDocument();
  });
});
