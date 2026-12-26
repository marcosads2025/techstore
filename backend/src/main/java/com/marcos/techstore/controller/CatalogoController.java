package com.marcos.techstore.controller;

import com.marcos.techstore.dto.CatalogoDtos.CategoriaResponse;
import com.marcos.techstore.dto.CatalogoDtos.ProdutoResponse;
import com.marcos.techstore.service.CatalogoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Catalogo", description = "Produtos e categorias (publico)")
public class CatalogoController {

    private final CatalogoService catalogoService;

    @GetMapping("/produtos")
    @Operation(summary = "Lista produtos com busca por nome, filtro de categoria e paginacao")
    public Page<ProdutoResponse> listarProdutos(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) Long categoriaId,
            @PageableDefault(size = 12, sort = "nome", direction = Sort.Direction.ASC) Pageable pageable) {
        return catalogoService.listarProdutos(nome, categoriaId, pageable);
    }

    @GetMapping("/produtos/{id}")
    @Operation(summary = "Detalhe de um produto")
    public ProdutoResponse buscarProduto(@PathVariable Long id) {
        return catalogoService.buscarProduto(id);
    }

    @GetMapping("/categorias")
    @Operation(summary = "Lista as categorias da loja")
    public List<CategoriaResponse> listarCategorias() {
        return catalogoService.listarCategorias();
    }
}
