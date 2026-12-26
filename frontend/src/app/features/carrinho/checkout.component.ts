import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FormaPagamento } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { CarrinhoService } from '../../core/services/carrinho.service';
import { mensagemErro, moeda } from '../../shared/formatos';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container">
      <h1>Finalizar compra</h1>
      @if (carrinho.itens().length === 0) {
        <div class="cartão vazio">
          <p>Seu carrinho esta vazio.</p>
          <p style="margin-top:14px"><a class="btn btn-primario" routerLink="/">Ver produtos</a></p>
        </div>
      } @else {
        <div class="layout">
          <form class="cartão" (ngSubmit)="confirmar()">
            @if (erro()) { <div class="erro">{{ erro() }}</div> }
            <h2>Entrega</h2>
            <div class="campo">
              <label for="endereco">Endereço completo (rua, número, bairro, cidade/UF, CEP)</label>
              <textarea id="endereco" name="endereco" rows="2" required [(ngModel)]="endereco"></textarea>
            </div>
            <h2>Pagamento</h2>
            <div class="pagamentos">
              <label><input type="radio" name="pagamento" value="PIX" [(ngModel)]="formaPagamento"> Pix</label>
              <label><input type="radio" name="pagamento" value="CARTAO_CREDITO" [(ngModel)]="formaPagamento"> Cartão de crédito</label>
              <label><input type="radio" name="pagamento" value="BOLETO" [(ngModel)]="formaPagamento"> Boleto</label>
            </div>
            <p class="dica">Pagamento simulado para fins de demonstração - nenhum valor real e cobrado.</p>
            <h2>Cupom de desconto</h2>
            <div class="cupom">
              <input name="cupom" placeholder="Ex.: BEMVINDO10" [(ngModel)]="cupomCodigo">
              <button type="button" class="btn btn-claro" (click)="aplicarCupom()">Aplicar</button>
            </div>
            @if (cupomMensagem()) {
              <p [class.sucesso]="descontoPercentual() > 0" [class.erro]="descontoPercentual() === 0"
                 style="margin-top:10px">{{ cupomMensagem() }}</p>
            }
            <button class="btn btn-primario confirmar" type="submit" [disabled]="enviando()">
              {{ enviando() ? 'Processando...' : 'Confirmar pedido - ' + moeda(total()) }}
            </button>
          </form>
          <aside class="cartão resumo">
            <h2>Resumo do pedido</h2>
            @for (item of carrinho.itens(); track item.produto.id) {
              <p><span>{{ item.quantidade }}x {{ item.produto.nome }}</span>
                 <strong>{{ moeda(item.produto.preco * item.quantidade) }}</strong></p>
            }
            <hr>
            <p><span>Subtotal</span><strong>{{ moeda(carrinho.subtotal()) }}</strong></p>
            @if (desconto() > 0) {
              <p class="desconto"><span>Desconto do cupom</span><strong>- {{ moeda(desconto()) }}</strong></p>
            }
            <p><span>Frete</span><strong>{{ frete() === 0 ? 'Grátis' : moeda(frete()) }}</strong></p>
            <p class="total"><span>Total</span><strong>{{ moeda(total()) }}</strong></p>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    h1 { margin-bottom: 20px; }
    h2 { font-size: 18px; margin: 18px 0 12px; }
    h2:first-of-type { margin-top: 0; }
    .layout { display: grid; grid-template-columns: 1.6fr 1fr; gap: 20px; align-items: start; }
    .pagamentos { display: flex; flex-direction: column; gap: 10px; }
    .pagamentos label { display: flex; gap: 10px; align-items: center; cursor: pointer; }
    .dica { color: var(--cinza); font-size: 13px; margin-top: 10px; }
    .cupom { display: flex; gap: 10px; }
    .cupom input { flex: 1; padding: 11px 12px; border: 1px solid var(--borda); border-radius: 10px; text-transform: uppercase; }
    .confirmar { width: 100%; margin-top: 22px; padding: 14px; font-size: 16px; }
    .resumo h2 { margin-top: 0; }
    .resumo p { display: flex; justify-content: space-between; gap: 14px; margin-bottom: 10px; font-size: 14px; }
    .resumo hr { border: 0; border-top: 1px solid var(--borda); margin: 14px 0; }
    .resumo .desconto { color: var(--verde); }
    .resumo .total { font-size: 18px; color: var(--azul); }
    @media (max-width: 860px) { .layout { grid-template-columns: 1fr; } }
  `]
})
export class CheckoutComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  carrinho = inject(CarrinhoService);
  moeda = moeda;

  endereco = '';
  formaPagamento: FormaPagamento = 'PIX';
  cupomCodigo = '';
  erro = signal('');
  enviando = signal(false);
  descontoPercentual = signal(0);
  cupomMensagem = signal('');

  desconto = computed(() => Math.round(this.carrinho.subtotal() * this.descontoPercentual()) / 100);
  frete = computed(() => (this.carrinho.subtotal() - this.desconto() >= 299 ? 0 : 19.9));
  total = computed(() => this.carrinho.subtotal() - this.desconto() + this.frete());

  aplicarCupom(): void {
    const codigo = this.cupomCodigo.trim().toUpperCase();
    if (!codigo) return;
    this.api.validarCupom(codigo).subscribe({
      next: cupom => {
        if (cupom.valido) {
          this.descontoPercentual.set(cupom.percentualDesconto);
          this.cupomMensagem.set(`Cupom ${cupom.codigo} aplicado: ${cupom.percentualDesconto}% de desconto.`);
        } else {
          this.descontoPercentual.set(0);
          this.cupomMensagem.set('Cupom invalido ou expirado.');
        }
      },
      error: e => this.erro.set(mensagemErro(e))
    });
  }

  confirmar(): void {
    this.enviando.set(true);
    this.erro.set('');
    const itens = this.carrinho.itens().map(i => ({ produtoId: i.produto.id, quantidade: i.quantidade }));
    const cupom = this.descontoPercentual() > 0 ? this.cupomCodigo.trim().toUpperCase() : null;
    this.api.criarPedido(itens, this.formaPagamento, cupom, this.endereco.trim()).subscribe({
      next: pedido => {
        this.carrinho.limpar();
        this.router.navigate(['/pedidos'], { queryParams: { novo: pedido.id } });
      },
      error: e => {
        this.erro.set(mensagemErro(e));
        this.enviando.set(false);
      }
    });
  }
}
