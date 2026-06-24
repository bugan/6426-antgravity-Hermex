import { supabase } from '../lib/supabase';
import type { Locacao } from '../types/locacao';

export const fetchLocacoesByCliente = async (clienteId: string): Promise<Locacao[]> => {
  const { data, error } = await supabase
    .from('locacoes')
    .select('*, veiculos(*, marcas(*), imagens_veiculo(*)), planos_protecao(*)')
    .eq('cliente_id', clienteId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as unknown as Locacao[];
};
