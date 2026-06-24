import type { Veiculo } from './veiculo';
import type { PlanoProtecao } from './protecao';

export type LocacaoStatus = 'confirmada' | 'pendente' | 'em_andamento' | 'concluida' | 'cancelada';

export interface Locacao {
  id: string;
  cliente_id: string | null;
  veiculo_id: string;
  plano_protecao_id: string | null;
  filial_retirada_id: string | null;
  filial_devolucao_id: string | null;
  data_retirada: string;
  hora_retirada: string;
  data_devolucao: string;
  hora_devolucao: string;
  status: LocacaoStatus;
  preco_total: number | null;
  created_at?: string;
  veiculos?: Veiculo;
  planos_protecao?: PlanoProtecao | null;
}
