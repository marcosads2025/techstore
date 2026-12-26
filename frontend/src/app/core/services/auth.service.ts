import { Injectable, computed, signal } from '@angular/core';
import { AuthResponse, Usuario } from '../models/models';

const CHAVE = 'techstore.auth';

/** Estado da sessao com signals; token persistido no localStorage. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private _usuario = signal<Usuario | null>(this.lerSessao()?.usuario ?? null);
  private _token = signal<string | null>(this.lerSessao()?.token ?? null);

  usuario = this._usuario.asReadonly();
  logado = computed(() => this._usuario() !== null);
  ehAdmin = computed(() => this._usuario()?.perfil === 'ADMIN');

  get token(): string | null { return this._token(); }

  salvarSessao(resposta: AuthResponse): void {
    localStorage.setItem(CHAVE, JSON.stringify(resposta));
    this._usuario.set(resposta.usuario);
    this._token.set(resposta.token);
  }

  sair(): void {
    localStorage.removeItem(CHAVE);
    this._usuario.set(null);
    this._token.set(null);
  }

  private lerSessao(): AuthResponse | null {
    try {
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? JSON.parse(bruto) as AuthResponse : null;
    } catch {
      return null;
    }
  }
}
