package com.marcos.techstore.controller;

import com.marcos.techstore.dto.CatalogoDtos.CategoriaRequest;
import com.marcos.techstore.dto.CatalogoDtos.CategoriaResponse;
import com.marcos.techstore.dto.CatalogoDtos.ProdutoRequest;
import com.marcos.techstore.dto.CatalogoDtos.ProdutoResponse;
import com.marcos.techstore.dto.PedidoDtos.DashboardResponse;
import com.marcos.techstore.dto.PedidoDtos.PedidoResponse;
import com.marcos.techstore.dto.PedidoDtos.StatusRequest;
import com.marcos.techstore.service.CatalogoService;
import com.marcos.techstore.service.DashboardService;
import com.marcos.techstore.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Area administrativa - exige perfil ADMIN (ver SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Administracao", description = "Painel do lojista (somente ADMIN)")
public class AdminController {

    private final CatalogoService catalogoService;
    private final PedidoService pedidoService;
    private final DashboardService dashboardService;

    @GetMapping("/dashboard")
    @Operation(summary = "Resumo da loja: produtos, pedidos, faturamento e clientes")
    public DashboardResponse dashboard() {
        return dashboardService.resumo();
    }

    @PostMapping("/categorias")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoriaResponse criarCategoria(@Valid @RequestBody CategoriaRequest request) {
        return catalogoService.criarCategoria(request);
    }

    @PostMapping("/produtos")
    @ResponseStatus(HttpStatus.CREATED)
    public ProdutoResponse criarProduto(@Valid @RequestBody ProdutoRequest request) {
        return catalogoService.criarProduto(request);
    }

    @PutMapping("/produtos/{id}")
    public ProdutoResponse atualizarProduto(@PathVariable Long id,
                                            @Valid @RequestBody ProdutoRequest request) {
        return catalogoService.atualizarProduto(id, request);
    }

    @DeleteMapping("/produtos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Desativa o produto (exclusao logica)")
    public void desativarProduto(@PathVariable Long id) {
        catalogoService.desativarProduto(id);
    }

    @GetMapping("/pedidos")
    public Page<PedidoResponse> listarPedidos(@PageableDefault(size = 10) Pageable pageable) {
        return pedidoService.listarTodos(pageable);
    }

    @PatchMapping("/pedidos/{id}/status")
    public PedidoResponse atualizarStatus(@PathVariable Long id,
                                          @Valid @RequestBody StatusRequest request) {
        return pedidoService.atualizarStatus(id, request.status());
    }
}
