package com.marcos.techstore.dto;

import com.marcos.techstore.domain.FormaPagamento;
import com.marcos.techstore.domain.ItemPedido;
import com.marcos.techstore.domain.Pedido;
import com.marcos.techstore.domain.StatusPedido;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class PedidoDtos {

    private PedidoDtos() {
    }

    public record ItemRequest(
            @NotNull(message = "Produto e obrigatorio") Long produtoId,
            @NotNull @Min(value = 1, message = "Quantidade minima e 1") Integer quantidade) {
    }

    public record PedidoRequest(
            @NotEmpty(message = "Pedido precisa de pelo menos um item") @Valid List<ItemRequest> itens,
            @NotNull(message = "Forma de pagamento e obrigatoria") FormaPagamento formaPagamento,
            @Size(max = 40) String cupomCodigo,
            @NotBlank(message = "Endereco de entrega e obrigatorio") @Size(max = 255) String enderecoEntrega) {
    }

    public record ItemResponse(Long produtoId, String nomeProduto, BigDecimal precoUnitario,
                               Integer quantidade, BigDecimal subtotal) {
        public static ItemResponse de(ItemPedido i) {
            return new ItemResponse(i.getProduto().getId(), i.getNomeProduto(),
                    i.getPrecoUnitario(), i.getQuantidade(), i.subtotal());
        }
    }

    public record PedidoResponse(
            Long id, StatusPedido status, FormaPagamento formaPagamento,
            BigDecimal subtotal, BigDecimal desconto, BigDecimal frete, BigDecimal total,
            String cupomCodigo, String enderecoEntrega, String clienteNome, String clienteEmail,
            LocalDateTime criadoEm, List<ItemResponse> itens) {

        public static PedidoResponse de(Pedido p) {
            return new PedidoResponse(
                    p.getId(), p.getStatus(), p.getFormaPagamento(),
                    p.getSubtotal(), p.getDesconto(), p.getFrete(), p.getTotal(),
                    p.getCupomCodigo(), p.getEnderecoEntrega(),
                    p.getUsuario().getNome(), p.getUsuario().getEmail(),
                    p.getCriadoEm(),
                    p.getItens().stream().map(ItemResponse::de).toList());
        }
    }

    public record StatusRequest(@NotNull(message = "Status e obrigatorio") StatusPedido status) {
    }

    public record CupomResponse(String codigo, BigDecimal percentualDesconto, boolean valido) {
    }

    public record DashboardResponse(long totalProdutos, long totalPedidos, long pedidosAguardandoPagamento,
                                    BigDecimal faturamento, long totalClientes) {
    }
}
