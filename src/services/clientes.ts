import { supabase } from '../lib/supabase';
import type { Cliente } from '../types/cliente';

export const fetchCliente = async (userId: string): Promise<Cliente | null> => {
  const { data, error } = await supabase
    .from('clientes')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const upsertCliente = async (cliente: Cliente): Promise<void> => {
  const { error } = await supabase
    .from('clientes')
    .upsert(cliente);

  if (error) {
    throw new Error(error.message);
  }
};
