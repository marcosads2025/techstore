export interface Usuario { id: number; nome: string; email: string; perfil: 'USER' | 'ADMIN'; }
export interface AuthResponse { token: string; tipo: string; usuario: Usuario; }
export interface Categoria { id: number; nome: string; descricao: string | null; }
export interface Produto {
  id: number; nome: string; descricao: string | null; preco: number; estoque: number;
  imagemUrl: string | null; ativo: boolean; categoriaId: number; categoriaNome: string;
}
export interface Pagina<T> { content: T[]; totalElements: number; totalPages: number; number: number; size: number; }
export type StatusPedido = 'AGUARDANDO_PAGAMENTO' | 'PAGO' | 'ENVIADO' | 'ENTREGUE' | 'CANCELADO';
export type FormaPagamento = 'PIX' | 'CARTAO_CREDITO' | 'BOLETO';
export interface ItemPedido { produtoId: number; nomeProduto: string; precoUnitario: number; quantidade: number; subtotal: number; }
export interface Pedido {
  id: number; status: StatusPedido; formaPagamento: FormaPagamento;
  subtotal: number; desconto: number; frete: number; total: number;
  cupomCodigo: string | null; enderecoEntrega: string;
  clienteNome: string; clienteEmail: string; criadoEm: string; itens: ItemPedido[];
}
export interface Cupom { codigo: string; percentualDesconto: number; valido: boolean; }
export interface Dashboard {
  totalProdutos: number; totalPedidos: number; pedidosAguardandoPagamento: number;
  faturamento: number; totalClientes: number;
}
export interface ItemCarrinho { produto: Produto; quantidade: number; }
