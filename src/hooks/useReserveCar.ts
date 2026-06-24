import { useState } from 'react';
import type { ReserveCarRequest, ReserveCarAccepted, ReserveCarError, ReserveCarStatus } from '../types/reservas';
import { reserveCarAtomic } from '../services/reservations';

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const useReserveCar = () => {
  const [status, setStatus] = useState<ReserveCarStatus>('idle');
  const [error, setError] = useState<ReserveCarError | null>(null);
  const [result, setResult] = useState<ReserveCarAccepted | null>(null);

  const reserve = async (request: ReserveCarRequest) => {
    setStatus('submitting');
    setError(null);
    setResult(null);

    // Retrieve or generate idempotency key
    let idempotencyKey = sessionStorage.getItem('idempotency-key');
    if (!idempotencyKey) {
      idempotencyKey = generateUUID();
      sessionStorage.setItem('idempotency-key', idempotencyKey);
    }

    try {
      const res = await reserveCarAtomic(request, idempotencyKey);
      setResult(res);
      setStatus('success');
      // Success: clean the idempotency key for future requests
      sessionStorage.removeItem('idempotency-key');
    } catch (err: any) {
      const mappedError: ReserveCarError = err;
      setError(mappedError);
      setStatus('error');

      const isRetriable = mappedError.statusCode >= 500 || mappedError.code === 'SERVER_ERROR' || mappedError.statusCode === 0;
      if (!isRetriable) {
        // Fatal error: clean the key so the user can start fresh with new parameters
        sessionStorage.removeItem('idempotency-key');
      }
    }
  };

  const reset = () => {
    setStatus('idle');
    setError(null);
    setResult(null);
    sessionStorage.removeItem('idempotency-key');
  };

  const isRetriable = error ? (error.statusCode >= 500 || error.code === 'SERVER_ERROR' || error.statusCode === 0) : false;

  return {
    status,
    error,
    result,
    isRetriable,
    reserve,
    reset,
  };
};
