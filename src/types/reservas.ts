export interface ReserveCarRequest {
  veiculo_id: string;
  start_at: string;          // ISO 8601 com timezone
  end_at: string;            // ISO 8601 com timezone
  filial_retirada_id?: string;
  filial_devolucao_id?: string;
  observacoes?: string;
}

export interface ReserveCarAccepted {
  job_id: string;
  status: 'pending';
  message: string;
}

export interface ReserveStatusResponse {
  job_id: string;
  veiculo_id: string;
  user_id: string;
  status: 'pending' | 'success' | 'error';
  locacao_id: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export type ReserveCarErrorCode =
  | 'CAR_UNAVAILABLE'        // 409 — veículo já reservado
  | 'VALIDATION_ERROR'       // 400 — dados inválidos
  | 'UNAUTHORIZED'           // 401 — não autenticado
  | 'FORBIDDEN'              // 403 — sem permissão
  | 'IDEMPOTENCY_CONFLICT'   // 422 — chave de idempotência conflitante
  | 'SERVER_ERROR';          // 500 — erro interno

export interface ReserveCarError {
  code: ReserveCarErrorCode;
  message: string;
  details?: unknown;
  statusCode: number;
}

export interface ReservationFormValues {
  pickupDate: string;        // YYYY-MM-DD
  pickupTime: string;        // HH:00
  returnDate: string;        // YYYY-MM-DD
  returnTime: string;        // HH:00
}

export interface ReservationFormErrors {
  pickupDate?: string;
  pickupTime?: string;
  returnDate?: string;
  returnTime?: string;
  period?: string;           // erro de período (duração mínima/máxima)
}

export type ReserveCarStatus = 'idle' | 'submitting' | 'success' | 'error';
