import { supabase } from '../lib/supabase';
import type {
  ReserveCarRequest,
  ReserveCarAccepted,
  ReserveStatusResponse,
  ReserveCarError,
  ReserveCarErrorCode
} from '../types/reservas';

const mapErrorCode = (status: number): ReserveCarErrorCode => {
  switch (status) {
    case 400:
      return 'VALIDATION_ERROR';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 409:
      return 'CAR_UNAVAILABLE';
    case 422:
      return 'IDEMPOTENCY_CONFLICT';
    default:
      return 'SERVER_ERROR';
  }
};

export const reserveCarAtomic = async (
  request: ReserveCarRequest,
  idempotencyKey: string
): Promise<ReserveCarAccepted> => {
  try {
    const { data, error } = await supabase.functions.invoke('reserve-car', {
      method: 'POST',
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
      body: request,
    });

    if (error) {
      // Supabase JS functions.invoke returns error if HTTP status >= 400
      const statusCode = (error as any).status || 500;
      const errorCode = mapErrorCode(statusCode);
      const customError: ReserveCarError = {
        code: errorCode,
        message: error.message || 'Erro ao processar reserva',
        statusCode,
      };
      throw customError;
    }

    return data as ReserveCarAccepted;
  } catch (err: any) {
    if (err.code && err.statusCode) {
      throw err; // It's already mapped
    }
    // Network or other unexpected errors
    const customError: ReserveCarError = {
      code: 'SERVER_ERROR',
      message: err.message || 'Falha na conexão com o servidor',
      statusCode: err.status || 0,
    };
    throw customError;
  }
};

export const getReserveStatus = async (jobId: string): Promise<ReserveStatusResponse> => {
  const { data, error } = await supabase.functions.invoke(`reserve-status?job_id=${jobId}`, {
    method: 'GET',
  });

  if (error) {
    throw new Error(error.message);
  }

  return data as ReserveStatusResponse;
};

export const fetchPendingJobs = async (): Promise<ReserveStatusResponse[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('reservas_status')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'pending');

  if (error) {
    throw new Error(error.message);
  }

  return data as ReserveStatusResponse[];
};
