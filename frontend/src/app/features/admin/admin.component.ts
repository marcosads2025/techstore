import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Categoria, Dashboard, Pedido, Produto, StatusPedido } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { CORES_STATUS, ROTULOS_STATUS, mensagemErro, moeda } from '../../shared/formatos';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="container">
      <h1>Painel administrativo</h1>
      @if (erro()) { <div class="erro">{{ erro() }}</div> }
      @if (mensagem()) { <div class="sucesso">{{ mensagem() }}</div> }

      @if (dashboard(); as d) {
        <div class="indicadores">
          <div class="cartão indicador"><span>Produtos ativos</span><strong>{{ d.totalProdutos }}</strong></div>
          <div class="cartão indicador"><span>Pedidos</span><strong>{{ d.totalPedidos }}</strong></div>
          <div class="cartão indicador"><span>Aguardando pagamento</span><strong>{{ d.pedidosAguardandoPagamento }}</strong></div>
          <div class="cartão indicador"><span>Faturamento</span><strong>{{ moeda(d.faturamento) }}</strong></div>
          <div class="cartão indicador"><span>Clientes</span><strong>{{ d.totalClientes }}</strong></div>
        </div>
      }

      <div class="abas">
        <button [class.ativa]="aba() === 'pedidos'" (click)="aba.set('pedidos')">Pedidos</button>
        <button [class.ativa]="aba() === 'produtos'" (click)="aba.set('produtos')">Produtos</button>
        <button [class.ativa]="aba() === 'categorias'" (click)="aba.set('categorias')">Categorias</button>
      </div>

      @if (aba() === 'pedidos') {
        <div class="cartão rolagem">
          <table class="tabela">
            <thead><tr><th>#</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Status</th><th>Alterar para</th></tr></thead>
            <tbody>
              @for (pedido of pedidos(); track pedido.id) {
                <tr>
                  <td>{{ pedido.id }}</td>
                  <td>{{ pedido.clienteNome }}<br><small>{{ pedido.clienteEmail }}</small></td>
                  <td>{{ pedido.itens.length }}</td>
                  <td class="preco">{{ moeda(pedido.total) }}</td>
                  <td><span class="badge" [style.background]="cores[pedido.status]">{{ rotulos[pedido.status] }}</span></td>
                  <td>
                    <select [ngModel]="pedido.status" (ngModelChange)="alterarStatus(pedido, $event)">
                      @for (s of statusList; track s) { <option [value]="s">{{ rotulos[s] }}</option> }
                    </select>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="vazio">Nenhum pedido ainda.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (aba() === 'produtos') {
        <form class="cartão formulario" (ngSubmit)="salvarProduto()">
          <h2>{{ editandoId() ? 'Editar produto #' + editandoId() : 'Novo produto' }}</h2>
          <div class="grade-form">
            <div class="campo"><label>Nome</label><input name="nome" required [(ngModel)]="form.nome"></div>
            <div class="campo"><label>Preço (R$)</label>
              <input name="preco" type="number" step="0.01" min="0.01" required [(ngModel)]="form.preco"></div>
            <div class="campo"><label>Estoque</label>
              <input name="estoque" type="number" min="0" required [(ngModel)]="form.estoque"></div>
            <div class="campo"><label>Categoria</label>
              <select name="categoria" required [(ngModel)]="form.categoriaId">
                @for (c of categorias(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
              </select>
            </div>
          </div>
          <div class="campo"><label>Descrição</label>
            <textarea name="descricao" rows="2" [(ngModel)]="form.descricao"></textarea></div>
          <div class="acoes">
            <button class="btn btn-azul" type="submit">{{ editandoId() ? 'Salvar alteracoes' : 'Cadastrar produto' }}</button>
            @if (editandoId()) {
              <button class="btn btn-claro" type="button" (click)="cancelarEdicao()">Cancelar edicao</button>
            }
          </div>
        </form>

        <div class="cartão rolagem" style="margin-top:18px">
          <table class="tabela">
            <thead><tr><th>Produto</th><th>Categoria</th><th>Preço</th><th>Estoque</th><th></th></tr></thead>
            <tbody>
              @for (p of produtos(); track p.id) {
                <tr>
                  <td>{{ p.nome }}</td><td>{{ p.categoriaNome }}</td>
                  <td class="preco">{{ moeda(p.preco) }}</td><td>{{ p.estoque }}</td>
                  <td class="acoes-linha">
                    <button class="btn btn-claro mini" (click)="editar(p)">Editar</button>
                    <button class="btn btn-perigo mini" (click)="desativar(p)">Desativar</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (aba() === 'categorias') {
        <form class="cartão formulario" (ngSubmit)="criarCategoria()">
          <h2>Nova categoria</h2>
          <div class="grade-form">
            <div class="campo"><label>Nome</label><input name="catNome" required [(ngModel)]="novaCategoria.nome"></div>
            <div class="campo"><label>Descrição</label><input name="catDescricao" [(ngModel)]="novaCategoria.descricao"></div>
          </div>
          <button class="btn btn-azul" type="submit">Cadastrar categoria</button>
        </form>
        <div class="cartão" style="margin-top:18px">
          <table class="tabela">
            <thead><tr><th>Categoria</th><th>Descrição</th></tr></thead>
            <tbody>
              @for (c of categorias(); track c.id) {
                <tr><td><strong>{{ c.nome }}</strong></td><td>{{ c.descricao }}</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    h1 { margin-bottom: 20px; }
    h2 { font-size: 18px; margin-bottom: 14px; }
    .indicadores { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 22px; }
    .indicador span { color: var(--cinza); font-size: 13px; display: block; margin-bottom: 6px; }
    .indicador strong { font-size: 28px; color: var(--azul); }
    .abas { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
    .abas button { padding: 10px 18px; border-radius: 999px; border: 1px solid var(--borda);
      background: #fff; cursor: pointer; font-weight: 600; }
    .abas button.ativa { background: var(--azul); color: #fff; border-color: var(--azul); }
    .rolagem { overflow-x: auto; }
    .grade-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0 14px; }
    .acoes { display: flex; gap: 12px; flex-wrap: wrap; }
    .acoes-linha { white-space: nowrap; }
    .mini { padding: 6px 12px; font-size: 13px; margin-right: 6px; }
    select { padding: 7px 9px; border: 1px solid var(--borda); border-radius: 8px; background: #fff; }
    small { color: var(--cinza); }
  `]
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  moeda = moeda;
  rotulos = ROTULOS_STATUS;
  cores = CORES_STATUS;
  statusList: StatusPedido[] = ['AGUARDANDO_PAGAMENTO', 'PAGO', 'ENVIADO', 'ENTREGUE', 'CANCELADO'];

  aba = signal<'pedidos' | 'produtos' | 'categorias'>('pedidos');
  dashboard = signal<Dashboard | null>(null);
  pedidos = signal<Pedido[]>([]);
  produtos = signal<Produto[]>([]);
  categorias = signal<Categoria[]>([]);
  erro = signal('');
  mensagem = signal('');
  editandoId = signal<number | null>(null);
  form = { nome: '', descricao: '', preco: 0, estoque: 0, imagemUrl: null as string | null, ativo: true, categoriaId: null as number | null };
  novaCategoria = { nome: '', descricao: '' };

  ngOnInit(): void {
    this.carregarTudo();
  }

  alterarStatus(pedido: Pedido, status: StatusPedido): void {
    this.api.atualizarStatusPedido(pedido.id, status).subscribe({
      next: () => { this.mensagem.set(`Pedido #${pedido.id} atualizado para ${this.rotulos[status]}.`); this.carregarTudo(); },
      error: e => this.erro.set(mensagemErro(e))
    });
  }

  salvarProduto(): void {
    const id = this.editandoId();
    const chamada = id ? this.api.atualizarProduto(id, this.form) : this.api.criarProduto(this.form);
    chamada.subscribe({
      next: p => {
        this.mensagem.set(`Produto "${p.nome}" ${id ? 'atualizado' : 'cadastrado'} com sucesso.`);
        this.cancelarEdicao();
        this.carregarTudo();
      },
      error: e => this.erro.set(mensagemErro(e))
    });
  }

  editar(p: Produto): void {
    this.editandoId.set(p.id);
    this.form = { nome: p.nome, descricao: p.descricao ?? '', preco: p.preco, estoque: p.estoque,
      imagemUrl: p.imagemUrl, ativo: p.ativo, categoriaId: p.categoriaId };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.form = { nome: '', descricao: '', preco: 0, estoque: 0, imagemUrl: null, ativo: true,
      categoriaId: this.categorias()[0]?.id ?? null };
  }

  desativar(p: Produto): void {
    if (!confirm(`Desativar "${p.nome}"? Ele sai do catálogo, mas o histórico de pedidos permanece.`)) return;
    this.api.desativarProduto(p.id).subscribe({
      next: () => { this.mensagem.set(`Produto "${p.nome}" desativado.`); this.carregarTudo(); },
      error: e => this.erro.set(mensagemErro(e))
    });
  }

  criarCategoria(): void {
    this.api.criarCategoria(this.novaCategoria.nome.trim(), this.novaCategoria.descricao.trim()).subscribe({
      next: c => {
        this.mensagem.set(`Categoria "${c.nome}" cadastrada.`);
        this.novaCategoria = { nome: '', descricao: '' };
        this.carregarTudo();
      },
      error: e => this.erro.set(mensagemErro(e))
    });
  }

  private carregarTudo(): void {
    this.api.dashboard().subscribe({ next: d => this.dashboard.set(d), error: e => this.erro.set(mensagemErro(e)) });
    this.api.adminPedidos().subscribe({ next: p => this.pedidos.set(p.content) });
    this.api.produtos('', null, 0, 'nome,asc').subscribe({ next: p => this.produtos.set(p.content) });
    this.api.categorias().subscribe({
      next: c => {
        this.categorias.set(c);
        if (!this.form.categoriaId && c.length) this.form.categoriaId = c[0].id;
      }
    });
  }
}
