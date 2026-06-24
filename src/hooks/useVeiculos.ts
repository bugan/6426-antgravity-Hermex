import { useState, useEffect } from 'react';
import type { Veiculo } from '../types/veiculo';
import { fetchVeiculos } from '../services/veiculos';

interface VeiculosFiltros {
  dataRetirada?: string;
  dataDevolucao?: string;
  localidade?: string;
}

export const useVeiculos = (filtros?: VeiculosFiltros) => {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Memoize filters using JSON.stringify
  const filtrosString = JSON.stringify(filtros);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        const data = await fetchVeiculos(filtros);
        if (isMounted) {
          setVeiculos(data);
          setLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Erro ao carregar veículos');
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [filtrosString]);

  return { veiculos, loading, error };
};
