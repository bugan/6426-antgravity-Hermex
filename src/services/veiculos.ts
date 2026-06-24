import { supabase } from '../lib/supabase';
import type { Veiculo } from '../types/veiculo';

interface VeiculosFiltros {
  dataRetirada?: string;    // YYYY-MM-DD
  dataDevolucao?: string;   // YYYY-MM-DD
  localidade?: string;
}

export const fetchVeiculos = async (filtros?: VeiculosFiltros): Promise<Veiculo[]> => {
  // 1. Call RPC to get available vehicle list (returns array of veiculos)
  const { data: rpcData, error: rpcError } = await supabase.rpc('veiculos_disponiveis', {
    p_data_retirada: filtros?.dataRetirada || null,
    p_data_devolucao: filtros?.dataDevolucao || null,
    p_localidade: filtros?.localidade || null,
  });

  if (rpcError) {
    throw new Error(rpcError.message);
  }

  if (!rpcData || rpcData.length === 0) {
    return [];
  }

  const ids = rpcData.map((v: any) => v.id);

  // 2. Fetch full relations for the returned vehicle IDs
  const { data: fullVeiculos, error: selectError } = await supabase
    .from('veiculos')
    .select('*, marcas(*), grupos(*), imagens_veiculo(*)')
    .in('id', ids);

  if (selectError) {
    throw new Error(selectError.message);
  }

  // Sort them back in the order returned by the RPC (or by price)
  return (fullVeiculos || []).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
};

export const fetchVeiculoById = async (id: string): Promise<Veiculo> => {
  const { data, error } = await supabase
    .from('veiculos')
    .select('*, marcas(*), grupos(*), imagens_veiculo(*)')
    .eq('id', id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};
