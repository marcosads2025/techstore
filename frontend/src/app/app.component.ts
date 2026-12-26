import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { CarrinhoService } from './core/services/carrinho.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="topo">
      <div class="topo-interno">
        <a routerLink="/" class="logo">Tech<span>Store</span></a>
        <nav>
          <a routerLink="/">Catálogo</a>
          @if (auth.logado()) {
            <a routerLink="/pedidos">Meus pedidos</a>
          }
          @if (auth.ehAdmin()) {
            <a routerLink="/admin">Administração</a>
          }
        </nav>
        <div class="acoes">
          <a routerLink="/carrinho" class="carrinho" aria-label="Carrinho">
            Carrinho
            @if (carrinho.quantidadeTotal() > 0) {
              <span class="qtd">{{ carrinho.quantidadeTotal() }}</span>
            }
          </a>
          @if (auth.logado()) {
            <span class="ola">Olá, {{ primeiroNome() }}</span>
            <button class="sair" (click)="sair()">Sair</button>
          } @else {
            <a routerLink="/login" class="entrar">Entrar</a>
            <a routerLink="/registro" class="btn btn-primario btn-pequeno">Criar conta</a>
          }
        </div>
      </div>
    </header>
    <main><router-outlet /></main>
    <footer>
      <p><strong>TechStore</strong> - projeto full stack de Jose Marcos da Silva
        (<a href="https://github.com/marcosads2025" target="_blank" rel="noopener">github.com/marcosads2025</a>)</p>
      <p class="mini">Java 17 + Spring Boot 3 + Angular + PostgreSQL + Docker</p>
    </footer>
  `,
  styles: [`
    .topo { background: var(--azul); color: #fff; position: sticky; top: 0; z-index: 10; box-shadow: 0 2px 12px rgba(0,0,0,.18); }
    .topo-interno { max-width: 1180px; margin: 0 auto; padding: 14px 16px; display: flex; align-items: center; gap: 28px; flex-wrap: wrap; }
    .logo { color: #fff; font-size: 26px; font-weight: 800; letter-spacing: -.5px; }
    .logo span { color: var(--amarelo); }
    nav { display: flex; gap: 20px; flex: 1; }
    nav a { color: #d7e2f5; font-weight: 600; font-size: 15px; }
    nav a:hover { color: #fff; }
    .acoes { display: flex; align-items: center; gap: 16px; }
    .carrinho { color: #fff; font-weight: 700; position: relative; }
    .qtd { background: var(--amarelo); color: #231a00; border-radius: 999px; padding: 1px 8px; font-size: 12px; margin-left: 4px; }
    .ola { color: #d7e2f5; font-size: 14px; }
    .entrar { color: #fff; font-weight: 700; }
    .btn-pequeno { padding: 8px 14px; font-size: 14px; }
    .sair { background: transparent; border: 1px solid #5b7db3; color: #fff; padding: 7px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; }
    footer { text-align: center; color: var(--cinza); padding: 28px 16px 36px; font-size: 14px; }
    footer .mini { margin-top: 4px; font-size: 12px; }
  `]
})
export class AppComponent {
  auth = inject(AuthService);
  carrinho = inject(CarrinhoService);
  private router = inject(Router);

  primeiroNome(): string {
    return this.auth.usuario()?.nome.split(' ')[0] ?? '';
  }

  sair(): void {
    this.auth.sair();
    this.router.navigateByUrl('/');
  }
}
