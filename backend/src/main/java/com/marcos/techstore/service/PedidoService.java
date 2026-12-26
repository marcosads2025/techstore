package com.marcos.techstore.service;

import com.marcos.techstore.domain.Cupom;
import com.marcos.techstore.domain.ItemPedido;
import com.marcos.techstore.domain.Pedido;
import com.marcos.techstore.domain.Produto;
import com.marcos.techstore.domain.StatusPedido;
import com.marcos.techstore.domain.Usuario;
import com.marcos.techstore.dto.PedidoDtos.CupomResponse;
import com.marcos.techstore.dto.PedidoDtos.PedidoRequest;
import com.marcos.techstore.dto.PedidoDtos.PedidoResponse;
import com.marcos.techstore.exception.RecursoNaoEncontradoException;
import com.marcos.techstore.exception.RegraDeNegocioException;
import com.marcos.techstore.repository.CupomRepository;
import com.marcos.techstore.repository.PedidoRepository;
import com.marcos.techstore.repository.ProdutoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

/**
 * Regras do checkout: valida estoque, baixa o estoque, aplica cupom e frete.
 * Frete gratis em compras a partir de R$ 299,00; abaixo disso, R$ 19,90.
 */
@Service
@RequiredArgsConstructor
public class PedidoService {

    static final BigDecimal FRETE_PADRAO = new BigDecimal("19.90");
    static final BigDecimal VALOR_FRETE_GRATIS = new BigDecimal("299.00");

    private final PedidoRepository pedidoRepository;
    private final ProdutoRepository produtoRepository;
    private final CupomRepository cupomRepository;

    @Transactional
    public PedidoResponse criar(Usuario cliente, PedidoRequest request) {
        Pedido pedido = Pedido.builder()
                .usuario(cliente)
                .status(StatusPedido.AGUARDANDO_PAGAMENTO)
                .formaPagamento(request.formaPagamento())
                .enderecoEntrega(request.enderecoEntrega().trim())
                .criadoEm(LocalDateTime.now())
                .atualizadoEm(LocalDateTime.now())
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        for (var itemRequest : request.itens()) {
            Produto produto = produtoRepository.findById(itemRequest.produtoId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "Produto nao encontrado: " + itemRequest.produtoId()));
            if (!produto.temEstoque(itemRequest.quantidade())) {
                throw new RegraDeNegocioException(
                        "Estoque insuficiente para o produto: " + produto.getNome());
            }
            produto.baixarEstoque(itemRequest.quantidade());
            produtoRepository.save(produto);

            ItemPedido item = ItemPedido.builder()
                    .produto(produto)
                    .nomeProduto(produto.getNome())
                    .precoUnitario(produto.getPreco())
                    .quantidade(itemRequest.quantidade())
                    .build();
            pedido.adicionarItem(item);
            subtotal = subtotal.add(item.subtotal());
        }

        BigDecimal desconto = BigDecimal.ZERO;
        if (request.cupomCodigo() != null && !request.cupomCodigo().isBlank()) {
            Cupom cupom = cupomValido(request.cupomCodigo());
            desconto = subtotal.multiply(cupom.getPercentualDesconto())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            pedido.setCupomCodigo(cupom.getCodigo());
        }

        BigDecimal frete = subtotal.subtract(desconto).compareTo(VALOR_FRETE_GRATIS) >= 0
                ? BigDecimal.ZERO
                : FRETE_PADRAO;

        pedido.setSubtotal(subtotal);
        pedido.setDesconto(desconto);
        pedido.setFrete(frete);
        pedido.setTotal(subtotal.subtract(desconto).add(frete));

        return PedidoResponse.de(pedidoRepository.save(pedido));
    }

    @Transactional(readOnly = true)
    public Page<PedidoResponse> meusPedidos(Usuario cliente, Pageable pageable) {
        return pedidoRepository.findByUsuarioIdOrderByCriadoEmDesc(cliente.getId(), pageable)
                .map(PedidoResponse::de);
    }

    @Transactional(readOnly = true)
    public PedidoResponse meuPedido(Usuario cliente, Long id) {
        return PedidoResponse.de(pedidoRepository.findByIdAndUsuarioId(id, cliente.getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido nao encontrado: " + id)));
    }

    /** Pagamento simulado: confirma o pagamento de um pedido aguardando pagamento. */
    @Transactional
    public PedidoResponse pagar(Usuario cliente, Long id) {
        Pedido pedido = pedidoRepository.findByIdAndUsuarioId(id, cliente.getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido nao encontrado: " + id));
        if (pedido.getStatus() != StatusPedido.AGUARDANDO_PAGAMENTO) {
            throw new RegraDeNegocioException("Pedido nao esta aguardando pagamento");
        }
        pedido.setStatus(StatusPedido.PAGO);
        pedido.setAtualizadoEm(LocalDateTime.now());
        return PedidoResponse.de(pedidoRepository.save(pedido));
    }

    /** Cancelamento pelo cliente devolve os itens ao estoque. */
    @Transactional
    public PedidoResponse cancelar(Usuario cliente, Long id) {
        Pedido pedido = pedidoRepository.findByIdAndUsuarioId(id, cliente.getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido nao encontrado: " + id));
        if (pedido.getStatus() == StatusPedido.ENVIADO || pedido.getStatus() == StatusPedido.ENTREGUE) {
            throw new RegraDeNegocioException("Pedido ja enviado nao pode ser cancelado");
        }
        if (pedido.getStatus() == StatusPedido.CANCELADO) {
            throw new RegraDeNegocioException("Pedido ja esta cancelado");
        }
        devolverEstoque(pedido);
        pedido.setStatus(StatusPedido.CANCELADO);
        pedido.setAtualizadoEm(LocalDateTime.now());
        return PedidoResponse.de(pedidoRepository.save(pedido));
    }

    @Transactional(readOnly = true)
    public CupomResponse validarCupom(String codigo) {
        return cupomRepository.findByCodigoIgnoreCase(codigo.trim())
                .filter(c -> Boolean.TRUE.equals(c.getAtivo()))
                .map(c -> new CupomResponse(c.getCodigo(), c.getPercentualDesconto(), true))
                .orElseGet(() -> new CupomResponse(codigo, BigDecimal.ZERO, false));
    }

    // ---------- Administracao ----------

    @Transactional(readOnly = true)
    public Page<PedidoResponse> listarTodos(Pageable pageable) {
        return pedidoRepository.findAllByOrderByCriadoEmDesc(pageable).map(PedidoResponse::de);
    }

    @Transactional
    public PedidoResponse atualizarStatus(Long id, StatusPedido novoStatus) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido nao encontrado: " + id));
        if (novoStatus == StatusPedido.CANCELADO && pedido.getStatus() != StatusPedido.CANCELADO) {
            devolverEstoque(pedido);
        }
        pedido.setStatus(novoStatus);
        pedido.setAtualizadoEm(LocalDateTime.now());
        return PedidoResponse.de(pedidoRepository.save(pedido));
    }

    private Cupom cupomValido(String codigo) {
        return cupomRepository.findByCodigoIgnoreCase(codigo.trim())
                .filter(c -> Boolean.TRUE.equals(c.getAtivo()))
                .orElseThrow(() -> new RegraDeNegocioException("Cupom invalido ou expirado: " + codigo));
    }

    private void devolverEstoque(Pedido pedido) {
        for (ItemPedido item : pedido.getItens()) {
            Produto produto = item.getProduto();
            produto.reporEstoque(item.getQuantidade());
            produtoRepository.save(produto);
        }
    }
}
