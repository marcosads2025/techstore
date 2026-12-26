import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { moeda } from '../../shared/formatos';

@Component({
  selector: 'app-carrinho',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container">
      <h1>Seu carrinho</h1>
      @if (carrinho.itens().length === 0) {
        <div class="cartão vazio">
          <p>Seu carrinho esta vazio.</p>
          <p style="margin-top:14px"><a class="btn btn-primario" routerLink="/">Ver produtos</a></p>
        </div>
      } @else {
        <div class="layout">
          <div class="cartão">
            <table class="tabela">
              <thead><tr><th>Produto</th><th>Preço</th><th>Qtd.</th><th>Subtotal</th><th></th></tr></thead>
              <tbody>
                @for (item of carrinho.itens(); track item.produto.id) {
                  <tr>
                    <td><a [routerLink]="['/produto', item.produto.id]">{{ item.produto.nome }}</a></td>
                    <td>{{ moeda(item.produto.preco) }}</td>
                    <td>
                      <div class="qtd">
                        <button (click)="alterar(item.produto.id, item.quantidade - 1)" aria-label="Diminuir">-</button>
                        <span>{{ item.quantidade }}</span>
                        <button (click)="alterar(item.produto.id, item.quantidade + 1)"
                                [disabled]="item.quantidade >= item.produto.estoque" aria-label="Aumentar">+</button>
                      </div>
                    </td>
                    <td class="preco">{{ moeda(item.produto.preco * item.quantidade) }}</td>
                    <td><button class="remover" (click)="carrinho.remover(item.produto.id)">Remover</button></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <aside class="cartão resumo">
            <h2>Resumo</h2>
            <p><span>Subtotal</span><strong>{{ moeda(carrinho.subtotal()) }}</strong></p>
            <p><span>Frete</span><strong>{{ carrinho.subtotal() >= 299 ? 'Grátis' : moeda(19.9) }}</strong></p>
            @if (carrinho.subtotal() < 299) {
              <p class="dica">Faltam {{ moeda(299 - carrinho.subtotal()) }} para frete grátis.</p>
            }
            <p class="dica">Cupom de desconto aplicado na proxima etapa.</p>
            <a class="btn btn-primario" routerLink="/checkout">Finalizar compra</a>
            <a class="continuar" routerLink="/">Continuar comprando</a>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    h1 { margin-bottom: 20px; }
    .layout { display: grid; grid-template-columns: 1.8fr 1fr; gap: 20px; align-items: start; }
    .qtd { display: inline-flex; align-items: center; gap: 10px; }
    .qtd button { width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--borda);
      background: #fff; cursor: pointer; font-weight: 700; }
    .remover { background: none; border: 0; color: var(--vermelho); cursor: pointer; font-size: 13px; }
    .resumo h2 { margin-bottom: 14px; font-size: 19px; }
    .resumo p { display: flex; justify-content: space-between; margin-bottom: 10px; }
    .resumo .dica { color: var(--cinza); font-size: 13px; }
    .resumo .btn { width: 100%; margin-top: 8px; }
    .continuar { display: block; text-align: center; margin-top: 14px; font-size: 14px; }
    @media (max-width: 860px) { .layout { grid-template-columns: 1fr; } }
  `]
})
export class CarrinhoComponent {
  carrinho = inject(CarrinhoService);
  moeda = moeda;

  alterar(produtoId: number, quantidade: number): void {
    this.carrinho.alterarQuantidade(produtoId, quantidade);
  }
}
