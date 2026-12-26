import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Categoria, Produto } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { mensagemErro, moeda } from '../../shared/formatos';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="hero">
      <div class="container hero-interno">
        <h1>Tecnologia com preço justo,<br>entrega rápida para todo o Brasil.</h1>
        <p>Notebooks, celulares, periféricos e componentes. Frete grátis em compras a partir de R$ 299.
           Use o cupom <strong>BEMVINDO10</strong> e ganhe 10% de desconto.</p>
      </div>
    </section>

    <div class="container">
      <div class="filtros cartão">
        <input type="search" placeholder="Buscar produto... (ex.: notebook, mouse, SSD)"
               [(ngModel)]="busca" (ngModelChange)="buscar()" aria-label="Buscar produto">
        <select [(ngModel)]="categoriaId" (ngModelChange)="buscar()" aria-label="Categoria">
          <option [ngValue]="null">Todas as categorias</option>
          @for (c of categorias(); track c.id) {
            <option [ngValue]="c.id">{{ c.nome }}</option>
          }
        </select>
        <select [(ngModel)]="ordenacao" (ngModelChange)="buscar()" aria-label="Ordenar">
          <option value="nome,asc">Nome (A-Z)</option>
          <option value="preco,asc">Menor preço</option>
          <option value="preco,desc">Maior preço</option>
        </select>
      </div>

      @if (erro()) { <div class="erro">{{ erro() }}</div> }
      @if (adicionado()) { <div class="sucesso">{{ adicionado() }} <a routerLink="/carrinho">Ver carrinho</a></div> }

      @if (carregando()) {
        <p class="vazio">Carregando produtos...</p>
      } @else if (produtos().length === 0) {
        <p class="vazio">Nenhum produto encontrado para essa busca.</p>
      } @else {
        <div class="grade">
          @for (p of produtos(); track p.id) {
            <article class="produto cartão">
              <span class="badge categoria">{{ p.categoriaNome }}</span>
              <a [routerLink]="['/produto', p.id]"><h2>{{ p.nome }}</h2></a>
              <p class="descricao">{{ p.descricao }}</p>
              <p class="preco grande">{{ moeda(p.preco) }}</p>
              <p class="parcelas">ou 10x de {{ moeda(p.preco / 10) }} sem juros</p>
              <p class="estoque" [class.pouco]="p.estoque <= 5">
                {{ p.estoque > 0 ? p.estoque + ' em estoque' : 'Esgotado' }}
              </p>
              <button class="btn btn-primario" [disabled]="p.estoque === 0" (click)="adicionar(p)">
                Adicionar ao carrinho
              </button>
            </article>
          }
        </div>
        @if (totalPaginas() > 1) {
          <div class="paginacao">
            <button class="btn btn-claro" [disabled]="pagina() === 0" (click)="mudarPagina(-1)">Anterior</button>
            <span>Página {{ pagina() + 1 }} de {{ totalPaginas() }}</span>
            <button class="btn btn-claro" [disabled]="pagina() + 1 >= totalPaginas()" (click)="mudarPagina(1)">Próxima</button>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .hero { background: linear-gradient(120deg, var(--azul), var(--azul-2)); color: #fff; }
    .hero-interno { padding-top: 44px; padding-bottom: 44px; }
    .hero h1 { font-size: clamp(26px, 4.5vw, 42px); line-height: 1.15; margin-bottom: 14px; }
    .hero p { color: #cfdcf2; max-width: 640px; font-size: 16px; line-height: 1.55; }
    .hero strong { color: var(--amarelo); }
    .filtros { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; margin-bottom: 20px; padding: 16px; }
    .filtros input, .filtros select { padding: 11px 12px; border: 1px solid var(--borda); border-radius: 10px; font-size: 15px; width: 100%; }
    .grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(258px, 1fr)); gap: 18px; }
    .produto { display: flex; flex-direction: column; gap: 8px; }
    .categoria { background: #e3ecfd; color: var(--azul); align-self: flex-start; }
    .produto h2 { font-size: 17px; line-height: 1.35; color: var(--texto); }
    .descricao { color: var(--cinza); font-size: 14px; line-height: 1.5; flex: 1; }
    .grande { font-size: 26px; }
    .parcelas { color: var(--cinza); font-size: 13px; }
    .estoque { color: var(--verde); font-size: 13px; font-weight: 600; }
    .estoque.pouco { color: var(--vermelho); }
    .paginacao { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 28px; }
    @media (max-width: 720px) { .filtros { grid-template-columns: 1fr; } }
  `]
})
export class CatalogoComponent implements OnInit {
  private api = inject(ApiService);
  private carrinho = inject(CarrinhoService);

  produtos = signal<Produto[]>([]);
  categorias = signal<Categoria[]>([]);
  carregando = signal(true);
  erro = signal('');
  adicionado = signal('');
  pagina = signal(0);
  totalPaginas = signal(0);
  busca = '';
  categoriaId: number | null = null;
  ordenacao = 'nome,asc';
  moeda = moeda;

  ngOnInit(): void {
    this.api.categorias().subscribe({ next: c => this.categorias.set(c) });
    this.carregar();
  }

  buscar(): void {
    this.pagina.set(0);
    this.carregar();
  }

  mudarPagina(delta: number): void {
    this.pagina.update(p => p + delta);
    this.carregar();
  }

  adicionar(produto: Produto): void {
    this.carrinho.adicionar(produto);
    this.adicionado.set(`"${produto.nome}" adicionado ao carrinho.`);
  }

  private carregar(): void {
    this.carregando.set(true);
    this.api.produtos(this.busca.trim(), this.categoriaId, this.pagina(), this.ordenacao).subscribe({
      next: pagina => {
        this.produtos.set(pagina.content);
        this.totalPaginas.set(pagina.totalPages);
        this.carregando.set(false);
      },
      error: e => {
        this.erro.set(mensagemErro(e));
        this.carregando.set(false);
      }
    });
  }
}
