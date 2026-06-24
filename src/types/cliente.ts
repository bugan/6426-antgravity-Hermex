export interface Cliente {
  id: string;
  created_at?: string;
  nome: string | null;
  cpf: string | null;
  telefone: string | null;
  cnh_numero: string | null;
  cnh_validade: string | null;
}
