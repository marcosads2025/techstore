import { Injectable, computed, signal } from '@angular/core';
import { ItemCarrinho, Produto } from '../models/models';

const CHAVE = 'techstore.carrinho';

/** Carrinho de compras com signals, persistido no navegador. */
@Injectable({ providedIn: 'root' })
export class CarrinhoService {
  private _itens = signal<ItemCarrinho[]>(this.ler());
  itens = this._itens.asReadonly();
  quantidadeTotal = computed(() => this._itens().reduce((s, i) => s + i.quantidade, 0));
  subtotal = computed(() => this._itens().reduce((s, i) => s + i.produto.preco * i.quantidade, 0));

  adicionar(produto: Produto, quantidade = 1): void {
    const itens = [...this._itens()];
    const existente = itens.find(i => i.produto.id === produto.id);
    if (existente) {
      existente.quantidade = Math.min(existente.quantidade + quantidade, produto.estoque);
    } else {
      itens.push({ produto, quantidade });
    }
    this.salvar(itens);
  }

  alterarQuantidade(produtoId: number, quantidade: number): void {
    const itens = this._itens()
      .map(i => i.produto.id === produtoId ? { ...i, quantidade } : i)
      .filter(i => i.quantidade > 0);
    this.salvar(itens);
  }

  remover(produtoId: number): void {
    this.salvar(this._itens().filter(i => i.produto.id !== produtoId));
  }

  limpar(): void {
    this.salvar([]);
  }

  private salvar(itens: ItemCarrinho[]): void {
    this._itens.set(itens);
    localStorage.setItem(CHAVE, JSON.stringify(itens));
  }

  private ler(): ItemCarrinho[] {
    try {
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? JSON.parse(bruto) as ItemCarrinho[] : [];
    } catch {
      return [];
    }
  }
}
