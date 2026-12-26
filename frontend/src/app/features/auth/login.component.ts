import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { mensagemErro } from '../../shared/formatos';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container">
      <form class="cartão formulario" (ngSubmit)="entrar()">
        <h1>Entrar na TechStore</h1>
        @if (erro()) { <div class="erro">{{ erro() }}</div> }
        <div class="campo">
          <label for="email">E-mail</label>
          <input id="email" type="email" name="email" required [(ngModel)]="email" autocomplete="email">
        </div>
        <div class="campo">
          <label for="senha">Senha</label>
          <input id="senha" type="password" name="senha" required [(ngModel)]="senha" autocomplete="current-password">
        </div>
        <button class="btn btn-primario" type="submit" [disabled]="carregando()">
          {{ carregando() ? 'Entrando...' : 'Entrar' }}
        </button>
        <p class="troca">Ainda não tem conta? <a routerLink="/registro">Criar conta grátis</a></p>
        <div class="demo">
          <strong>Contas de demonstração</strong>
          <p>Cliente: cliente&#64;techstore.com / cliente123</p>
          <p>Admin: admin&#64;techstore.com / admin123</p>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .formulario { max-width: 440px; margin: 32px auto; }
    h1 { font-size: 24px; margin-bottom: 20px; }
    .btn { width: 100%; }
    .troca { text-align: center; margin-top: 16px; color: var(--cinza); font-size: 14px; }
    .demo { margin-top: 20px; background: var(--fundo); border: 1px dashed var(--borda);
      border-radius: 10px; padding: 14px; font-size: 13px; color: var(--cinza); line-height: 1.7; }
  `]
})
export class LoginComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private rota = inject(ActivatedRoute);

  email = '';
  senha = '';
  erro = signal('');
  carregando = signal(false);

  entrar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.api.login(this.email.trim(), this.senha).subscribe({
      next: resposta => {
        this.auth.salvarSessao(resposta);
        const destino = this.rota.snapshot.queryParamMap.get('voltarPara') ?? '/';
        this.router.navigateByUrl(destino);
      },
      error: e => {
        this.erro.set(mensagemErro(e));
        this.carregando.set(false);
      }
    });
  }
}
