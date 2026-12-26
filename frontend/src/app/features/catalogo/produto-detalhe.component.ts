import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Produto } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { mensagemErro, moeda } from '../../shared/formatos';

@Component({
  selector: 'app-produto-detalhe',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container">
      <a routerLink="/">&larr; Voltar ao catálogo</a>
      @if (erro()) { <div class="erro" style="margin-top:16px">{{ erro() }}</div> }
      @if (produto(); as p) {
        <div class="detalhe cartão">
          <div>
            <span class="badge categoria">{{ p.categoriaNome }}</span>
            <h1>{{ p.nome }}</h1>
            <p class="descricao">{{ p.descricao }}</p>
            <ul class="vantagens">
              <li>Frete grátis em compras a partir de R$ 299</li>
              <li>10% de desconto com o cupom BEMVINDO10</li>
              <li>Troca grátis em ate 30 dias</li>
            </ul>
          </div>
          <div class="compra">
            <p class="preco grande">{{ moeda(p.preco) }}</p>
            <p class="parcelas">ou 10x de {{ moeda(p.preco / 10) }} sem juros no cartão</p>
            <p class="estoque">{{ p.estoque > 0 ? p.estoque + ' unidades em estoque' : 'Produto esgotado' }}</p>
            <div class="campo">
              <label for="qtd">Quantidade</label>
              <input id="qtd" type="number" min="1" [max]="p.estoque" [(ngModel)]="quantidade">
            </div>
            <button class="btn btn-primario" [disabled]="p.estoque === 0" (click)="adicionar()">
              Adicionar ao carrinho
            </button>
            @if (adicionado()) {
              <p class="sucesso" style="margin-top:12px">Adicionado! <a routerLink="/carrinho">Ir para o carrinho</a></p>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .detalhe { display: grid; grid-template-columns: 1.6fr 1fr; gap: 32px; margin-top: 16px; }
    .categoria { background: #e3ecfd; color: var(--azul); }
    h1 { font-size: 30px; line-height: 1.25; margin: 12px 0; }
    .descricao { color: var(--cinza); line-height: 1.65; }
    .vantagens { margin: 20px 0 0 18px; color: var(--cinza); line-height: 1.9; font-size: 14px; }
    .compra { border-left: 1px solid var(--borda); padding-left: 32px; }
    .grande { font-size: 36px; }
    .parcelas { color: var(--cinza); font-size: 14px; margin: 4px 0 14px; }
    .estoque { color: var(--verde); font-weight: 600; margin-bottom: 16px; }
    .compra .btn { width: 100%; }
    @media (max-width: 820px) {
      .detalhe { grid-template-columns: 1fr; }
      .compra { border-left: 0; padding-left: 0; border-top: 1px solid var(--borda); padding-top: 20px; }
    }
  `]
})
export class ProdutoDetalheComponent implements OnInit {
  private api = inject(ApiService);
  private carrinho = inject(CarrinhoService);
  private rota = inject(ActivatedRoute);

  produto = signal<Produto | null>(null);
  erro = signal('');
  adicionado = signal(false);
  quantidade = 1;
  moeda = moeda;

  ngOnInit(): void {
    const id = Number(this.rota.snapshot.paramMap.get('id'));
    this.api.produto(id).subscribe({
      next: p => this.produto.set(p),
      error: e => this.erro.set(mensagemErro(e))
    });
  }

  adicionar(): void {
    const p = this.produto();
    if (!p) return;
    this.carrinho.adicionar(p, Math.max(1, Math.min(this.quantidade, p.estoque)));
    this.adicionado.set(true);
  }
}
