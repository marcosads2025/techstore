import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AuthResponse, Categoria, Cupom, Dashboard, FormaPagamento, Pagina, Pedido, Produto, StatusPedido, Usuario
} from '../models/models';

/** Cliente da API REST da TechStore (todas as chamadas passam pelo interceptor JWT). */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = '/api';

  // Autenticacao
  login(email: string, senha: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/auth/login`, { email, senha });
  }
  registrar(nome: string, email: string, senha: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/auth/registro`, { nome, email, senha });
  }
  me(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.base}/auth/me`);
  }

  // Catalogo publico
  produtos(nome: string, categoriaId: number | null, pagina: number, ordenacao: string): Observable<Pagina<Produto>> {
    let params = new HttpParams().set('page', pagina).set('size', 12).set('sort', ordenacao);
    if (nome) params = params.set('nome', nome);
    if (categoriaId) params = params.set('categoriaId', categoriaId);
    return this.http.get<Pagina<Produto>>(`${this.base}/produtos`, { params });
  }
  produto(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.base}/produtos/${id}`);
  }
  categorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.base}/categorias`);
  }

  // Pedidos do cliente
  criarPedido(itens: { produtoId: number; quantidade: number }[], formaPagamento: FormaPagamento,
              cupomCodigo: string | null, enderecoEntrega: string): Observable<Pedido> {
    return this.http.post<Pedido>(`${this.base}/pedidos`,
      { itens, formaPagamento, cupomCodigo, enderecoEntrega });
  }
  meusPedidos(): Observable<Pagina<Pedido>> {
    return this.http.get<Pagina<Pedido>>(`${this.base}/pedidos`, { params: new HttpParams().set('size', 20) });
  }
  pagarPedido(id: number): Observable<Pedido> {
    return this.http.post<Pedido>(`${this.base}/pedidos/${id}/pagar`, {});
  }
  cancelarPedido(id: number): Observable<Pedido> {
    return this.http.post<Pedido>(`${this.base}/pedidos/${id}/cancelar`, {});
  }
  validarCupom(codigo: string): Observable<Cupom> {
    return this.http.get<Cupom>(`${this.base}/cupons/${encodeURIComponent(codigo)}`);
  }

  // Administracao
  dashboard(): Observable<Dashboard> {
    return this.http.get<Dashboard>(`${this.base}/admin/dashboard`);
  }
  adminPedidos(): Observable<Pagina<Pedido>> {
    return this.http.get<Pagina<Pedido>>(`${this.base}/admin/pedidos`,
      { params: new HttpParams().set('size', 20) });
  }
  atualizarStatusPedido(id: number, status: StatusPedido): Observable<Pedido> {
    return this.http.patch<Pedido>(`${this.base}/admin/pedidos/${id}/status`, { status });
  }
  criarProduto(corpo: unknown): Observable<Produto> {
    return this.http.post<Produto>(`${this.base}/admin/produtos`, corpo);
  }
  atualizarProduto(id: number, corpo: unknown): Observable<Produto> {
    return this.http.put<Produto>(`${this.base}/admin/produtos/${id}`, corpo);
  }
  desativarProduto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/produtos/${id}`);
  }
  criarCategoria(nome: string, descricao: string): Observable<Categoria> {
    return this.http.post<Categoria>(`${this.base}/admin/categorias`, { nome, descricao });
  }
}
