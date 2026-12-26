import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Pedido } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { CORES_STATUS, ROTULOS_STATUS, mensagemErro, moeda } from '../../shared/formatos';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container">
      <h1>Meus pedidos</h1>
      @if (novoPedido()) {
        <div class="sucesso">Pedido #{{ novoPedido() }} criado com sucesso!
          Confirme o pagamento abaixo para ele ser processado.</div>
      }
      @if (erro()) { <div class="erro">{{ erro() }}</div> }
      @if (carregando()) {
        <p class="vazio">Carregando pedidos...</p>
      } @else if (pedidos().length === 0) {
        <div class="cartão vazio">
          <p>Voce ainda não fez nenhum pedido.</p>
          <p style="margin-top:14px"><a class="btn btn-primario" routerLink="/">Ver produtos</a></p>
        </div>
      } @else {
        @for (pedido of pedidos(); track pedido.id) {
          <article class="cartão pedido">
            <header>
              <strong>Pedido #{{ pedido.id }}</strong>
              <span class="data">{{ formatarData(pedido.criadoEm) }}</span>
              <span class="badge" [style.background]="cores[pedido.status]">{{ rotulos[pedido.status] }}</span>
              <span class="total preco">{{ moeda(pedido.total) }}</span>
            </header>
            <table class="tabela">
              <tbody>
                @for (item of pedido.itens; track item.produtoId) {
                  <tr>
                    <td>{{ item.quantidade }}x {{ item.nomeProduto }}</td>
                    <td style="text-align:right">{{ moeda(item.subtotal) }}</td>
                  </tr>
                }
              </tbody>
            </table>
            <p class="detalhes">
              Subtotal {{ moeda(pedido.subtotal) }}
              @if (pedido.desconto > 0) { - desconto {{ moeda(pedido.desconto) }} ({{ pedido.cupomCodigo }}) }
              - frete {{ pedido.frete === 0 ? 'grátis' : moeda(pedido.frete) }}
              - pagamento: {{ rotuloPagamento(pedido.formaPagamento) }}
            </p>
            <p class="detalhes">Entrega: {{ pedido.enderecoEntrega }}</p>
            <div class="acoes">
              @if (pedido.status === 'AGUARDANDO_PAGAMENTO') {
                <button class="btn btn-primario" (click)="pagar(pedido)">Confirmar pagamento</button>
              }
              @if (pedido.status === 'AGUARDANDO_PAGAMENTO' || pedido.status === 'PAGO') {
                <button class="btn btn-perigo" (click)="cancelar(pedido)">Cancelar pedido</button>
              }
            </div>
          </article>
        }
      }
    </div>
  `,
  styles: [`
    h1 { margin-bottom: 20px; }
    .pedido { margin-bottom: 18px; }
    .pedido header { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 10px; }
    .pedido .data { color: var(--cinza); font-size: 13px; }
    .pedido .total { margin-left: auto; font-size: 19px; }
    .detalhes { color: var(--cinza); font-size: 13px; margin-top: 10px; }
    .acoes { display: flex; gap: 12px; margin-top: 16px; flex-wrap: wrap; }
  `]
})
export class PedidosComponent implements OnInit {
  private api = inject(ApiService);
  private rota = inject(ActivatedRoute);

  pedidos = signal<Pedido[]>([]);
  carregando = signal(true);
  erro = signal('');
  novoPedido = signal<string | null>(null);
  moeda = moeda;
  rotulos = ROTULOS_STATUS;
  cores = CORES_STATUS;

  ngOnInit(): void {
    this.novoPedido.set(this.rota.snapshot.queryParamMap.get('novo'));
    this.carregar();
  }

  pagar(pedido: Pedido): void {
    this.api.pagarPedido(pedido.id).subscribe({
      next: () => this.carregar(),
      error: e => this.erro.set(mensagemErro(e))
    });
  }

  cancelar(pedido: Pedido): void {
    if (!confirm(`Cancelar o pedido #${pedido.id}? Os itens voltam ao estoque.`)) return;
    this.api.cancelarPedido(pedido.id).subscribe({
      next: () => this.carregar(),
      error: e => this.erro.set(mensagemErro(e))
    });
  }

  formatarData(iso: string): string {
    return new Date(iso).toLocaleString('pt-BR');
  }

  rotuloPagamento(forma: string): string {
    return { PIX: 'Pix', CARTAO_CREDITO: 'Cartão de crédito', BOLETO: 'Boleto' }[forma] ?? forma;
  }

  private carregar(): void {
    this.api.meusPedidos().subscribe({
      next: pagina => {
        this.pedidos.set(pagina.content);
        this.carregando.set(false);
      },
      error: e => {
        this.erro.set(mensagemErro(e));
        this.carregando.set(false);
      }
    });
  }
}
