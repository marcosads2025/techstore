import { StatusPedido } from '../core/models/models';

export function moeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export const ROTULOS_STATUS: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
  PAGO: 'Pago',
  ENVIADO: 'Enviado',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado'
};

export const CORES_STATUS: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: '#fff3d6',
  PAGO: '#e6f4ee',
  ENVIADO: '#e3ecfd',
  ENTREGUE: '#e6f4ee',
  CANCELADO: '#fdecea'
};

/** Extrai a mensagem amigavel dos erros ProblemDetail da API. */
export function mensagemErro(erro: unknown): string {
  const e = erro as { error?: { detail?: string; erros?: string[] }; status?: number };
  if (e?.error?.erros?.length) return e.error.erros.join(' | ');
  if (e?.error?.detail) return e.error.detail;
  if (e?.status === 401) return 'Sessao expirada. Faca login novamente.';
  return 'Algo deu errado. Tente novamente em instantes.';
}
