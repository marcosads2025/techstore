package com.marcos.techstore.controller;

import com.marcos.techstore.domain.Usuario;
import com.marcos.techstore.dto.PedidoDtos.CupomResponse;
import com.marcos.techstore.dto.PedidoDtos.PedidoRequest;
import com.marcos.techstore.dto.PedidoDtos.PedidoResponse;
import com.marcos.techstore.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Pedidos", description = "Checkout e pedidos do cliente logado")
public class PedidoController {

    private final PedidoService pedidoService;

    @PostMapping("/pedidos")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Fecha um pedido a partir dos itens do carrinho")
    public PedidoResponse criar(@AuthenticationPrincipal Usuario cliente,
                                @Valid @RequestBody PedidoRequest request) {
        return pedidoService.criar(cliente, request);
    }

    @GetMapping("/pedidos")
    @Operation(summary = "Meus pedidos (mais recentes primeiro)")
    public Page<PedidoResponse> meusPedidos(@AuthenticationPrincipal Usuario cliente,
                                            @PageableDefault(size = 10) Pageable pageable) {
        return pedidoService.meusPedidos(cliente, pageable);
    }

    @GetMapping("/pedidos/{id}")
    @Operation(summary = "Detalhe de um pedido meu")
    public PedidoResponse meuPedido(@AuthenticationPrincipal Usuario cliente, @PathVariable Long id) {
        return pedidoService.meuPedido(cliente, id);
    }

    @PostMapping("/pedidos/{id}/pagar")
    @Operation(summary = "Confirma o pagamento (simulado)")
    public PedidoResponse pagar(@AuthenticationPrincipal Usuario cliente, @PathVariable Long id) {
        return pedidoService.pagar(cliente, id);
    }

    @PostMapping("/pedidos/{id}/cancelar")
    @Operation(summary = "Cancela o pedido e devolve o estoque")
    public PedidoResponse cancelar(@AuthenticationPrincipal Usuario cliente, @PathVariable Long id) {
        return pedidoService.cancelar(cliente, id);
    }

    @GetMapping("/cupons/{codigo}")
    @Operation(summary = "Valida um cupom de desconto")
    public CupomResponse validarCupom(@PathVariable String codigo) {
        return pedidoService.validarCupom(codigo);
    }
}
