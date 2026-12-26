package com.marcos.techstore.dto;

import com.marcos.techstore.domain.Categoria;
import com.marcos.techstore.domain.Produto;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public final class CatalogoDtos {

    private CatalogoDtos() {
    }

    public record CategoriaRequest(
            @NotBlank(message = "Nome da categoria e obrigatorio") @Size(max = 80) String nome,
            @Size(max = 255) String descricao) {
    }

    public record CategoriaResponse(Long id, String nome, String descricao) {
        public static CategoriaResponse de(Categoria c) {
            return new CategoriaResponse(c.getId(), c.getNome(), c.getDescricao());
        }
    }

    public record ProdutoRequest(
            @NotBlank(message = "Nome do produto e obrigatorio") @Size(max = 160) String nome,
            @Size(max = 1000) String descricao,
            @NotNull(message = "Preco e obrigatorio") @DecimalMin(value = "0.01", message = "Preco deve ser maior que zero") BigDecimal preco,
            @NotNull(message = "Estoque e obrigatorio") @Min(value = 0, message = "Estoque nao pode ser negativo") Integer estoque,
            @Size(max = 500) String imagemUrl,
            Boolean ativo,
            @NotNull(message = "Categoria e obrigatoria") Long categoriaId) {
    }

    public record ProdutoResponse(
            Long id, String nome, String descricao, BigDecimal preco, Integer estoque,
            String imagemUrl, Boolean ativo, Long categoriaId, String categoriaNome) {

        public static ProdutoResponse de(Produto p) {
            return new ProdutoResponse(
                    p.getId(), p.getNome(), p.getDescricao(), p.getPreco(), p.getEstoque(),
                    p.getImagemUrl(), p.getAtivo(),
                    p.getCategoria().getId(), p.getCategoria().getNome());
        }
    }
}
