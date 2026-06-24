import { supabase } from '../lib/supabase';
import type { PlanoProtecao } from '../types/protecao';

export const fetchPlanosProtecao = async (): Promise<PlanoProtecao[]> => {
  const { data, error } = await supabase
    .from('planos_protecao')
    .select('*, coberturas_plano(*)')
    .order('preco_por_dia', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  // Sort covers internally by their order
  const planos = data || [];
  planos.forEach((plano: any) => {
    if (plano.coberturas_plano) {
      plano.coberturas_plano.sort((a: any, b: any) => a.ordem - b.ordem);
    }
  });

  return planos;
};
