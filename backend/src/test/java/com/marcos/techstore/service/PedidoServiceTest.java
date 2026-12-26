package com.marcos.techstore.service;

import com.marcos.techstore.domain.Categoria;
import com.marcos.techstore.domain.Cupom;
import com.marcos.techstore.domain.FormaPagamento;
import com.marcos.techstore.domain.Perfil;
import com.marcos.techstore.domain.Produto;
import com.marcos.techstore.domain.StatusPedido;
import com.marcos.techstore.domain.Usuario;
import com.marcos.techstore.dto.PedidoDtos.ItemRequest;
import com.marcos.techstore.dto.PedidoDtos.PedidoRequest;
import com.marcos.techstore.dto.PedidoDtos.PedidoResponse;
import com.marcos.techstore.exception.RegraDeNegocioException;
import com.marcos.techstore.repository.CupomRepository;
import com.marcos.techstore.repository.PedidoRepository;
import com.marcos.techstore.repository.ProdutoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PedidoServiceTest {

    @Mock
    private PedidoRepository pedidoRepository;
    @Mock
    private ProdutoRepository produtoRepository;
    @Mock
    private CupomRepository cupomRepository;

    @InjectMocks
    private PedidoService pedidoService;

    private Usuario cliente;
    private Produto mouse;

    @BeforeEach
    void preparar() {
        cliente = Usuario.builder().id(1L).nome("Cliente").email("cliente@techstore.com")
                .senha("x").perfil(Perfil.USER).criadoEm(LocalDateTime.now()).build();
        Categoria perifericos = Categoria.builder().id(1L).nome("Perifericos").build();
        mouse = Produto.builder().id(10L).nome("Mouse Gamer").descricao("Mouse sem fio")
                .preco(new BigDecimal("199.90")).estoque(5).ativo(true)
                .categoria(perifericos).criadoEm(LocalDateTime.now()).build();
    }

    @Test
    @DisplayName("Cria pedido baixando estoque e cobrando frete abaixo do valor minimo")
    void criarPedidoComFrete() {
        when(produtoRepository.findById(10L)).thenReturn(Optional.of(mouse));
        when(pedidoRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        PedidoResponse resposta = pedidoService.criar(cliente, new PedidoRequest(
                List.of(new ItemRequest(10L, 1)), FormaPagamento.PIX, null, "Rua A, 100 - Joao Pessoa/PB"));

        assertThat(resposta.status()).isEqualTo(StatusPedido.AGUARDANDO_PAGAMENTO);
        assertThat(resposta.subtotal()).isEqualByComparingTo("199.90");
        assertThat(resposta.frete()).isEqualByComparingTo("19.90");
        assertThat(resposta.total()).isEqualByComparingTo("219.80");
        assertThat(mouse.getEstoque()).isEqualTo(4);
        verify(pedidoRepository).save(any());
    }

    @Test
    @DisplayName("Aplica cupom de desconto e frete gratis acima de R$ 299")
    void criarPedidoComCupomEFreteGratis() {
        when(produtoRepository.findById(10L)).thenReturn(Optional.of(mouse));
        when(cupomRepository.findByCodigoIgnoreCase("BEMVINDO10")).thenReturn(Optional.of(
                Cupom.builder().codigo("BEMVINDO10")
                        .percentualDesconto(new BigDecimal("10.00")).ativo(true).build()));
        when(pedidoRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        PedidoResponse resposta = pedidoService.criar(cliente, new PedidoRequest(
                List.of(new ItemRequest(10L, 2)), FormaPagamento.CARTAO_CREDITO,
                "BEMVINDO10", "Rua A, 100 - Joao Pessoa/PB"));

        assertThat(resposta.subtotal()).isEqualByComparingTo("399.80");
        assertThat(resposta.desconto()).isEqualByComparingTo("39.98");
        assertThat(resposta.frete()).isEqualByComparingTo("0");
        assertThat(resposta.total()).isEqualByComparingTo("359.82");
        assertThat(mouse.getEstoque()).isEqualTo(3);
    }

    @Test
    @DisplayName("Rejeita pedido sem estoque suficiente")
    void rejeitaSemEstoque() {
        when(produtoRepository.findById(10L)).thenReturn(Optional.of(mouse));

        assertThatThrownBy(() -> pedidoService.criar(cliente, new PedidoRequest(
                List.of(new ItemRequest(10L, 99)), FormaPagamento.PIX, null, "Rua A, 100")))
                .isInstanceOf(RegraDeNegocioException.class)
                .hasMessageContaining("Estoque insuficiente");
    }

    @Test
    @DisplayName("Rejeita cupom invalido")
    void rejeitaCupomInvalido() {
        when(produtoRepository.findById(10L)).thenReturn(Optional.of(mouse));
        when(cupomRepository.findByCodigoIgnoreCase("NAOEXISTE")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> pedidoService.criar(cliente, new PedidoRequest(
                List.of(new ItemRequest(10L, 1)), FormaPagamento.PIX, "NAOEXISTE", "Rua A, 100")))
                .isInstanceOf(RegraDeNegocioException.class)
                .hasMessageContaining("Cupom invalido");
    }
}
