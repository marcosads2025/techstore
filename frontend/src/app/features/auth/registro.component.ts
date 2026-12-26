import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { mensagemErro } from '../../shared/formatos';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container">
      <form class="cartão formulario" (ngSubmit)="registrar()">
        <h1>Criar conta</h1>
        @if (erro()) { <div class="erro">{{ erro() }}</div> }
        <div class="campo">
          <label for="nome">Nome completo</label>
          <input id="nome" name="nome" required [(ngModel)]="nome" autocomplete="name">
        </div>
        <div class="campo">
          <label for="email">E-mail</label>
          <input id="email" type="email" name="email" required [(ngModel)]="email" autocomplete="email">
        </div>
        <div class="campo">
          <label for="senha">Senha (mínimo 6 caracteres)</label>
          <input id="senha" type="password" name="senha" required minlength="6"
                 [(ngModel)]="senha" autocomplete="new-password">
        </div>
        <button class="btn btn-primario" type="submit" [disabled]="carregando()">
          {{ carregando() ? 'Criando...' : 'Criar conta e entrar' }}
        </button>
        <p class="troca">Ja tem conta? <a routerLink="/login">Entrar</a></p>
      </form>
    </div>
  `,
  styles: [`
    .formulario { max-width: 440px; margin: 32px auto; }
    h1 { font-size: 24px; margin-bottom: 20px; }
    .btn { width: 100%; }
    .troca { text-align: center; margin-top: 16px; color: var(--cinza); font-size: 14px; }
  `]
})
export class RegistroComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  nome = '';
  email = '';
  senha = '';
  erro = signal('');
  carregando = signal(false);

  registrar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.api.registrar(this.nome.trim(), this.email.trim(), this.senha).subscribe({
      next: resposta => {
        this.auth.salvarSessao(resposta);
        this.router.navigateByUrl('/');
      },
      error: e => {
        this.erro.set(mensagemErro(e));
        this.carregando.set(false);
      }
    });
  }
}
