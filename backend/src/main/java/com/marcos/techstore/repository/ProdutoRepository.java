package com.marcos.techstore.repository;

import com.marcos.techstore.domain.Produto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    /**
     * Busca paginada do catalogo com filtros opcionais (nome e categoria).
     * Somente produtos ativos aparecem para o cliente.
     */
    @Query("""
            SELECT p FROM Produto p
            WHERE p.ativo = true
              AND (:nome IS NULL OR LOWER(p.nome) LIKE LOWER(CONCAT('%', :nome, '%')))
              AND (:categoriaId IS NULL OR p.categoria.id = :categoriaId)
            """)
    Page<Produto> buscarCatalogo(@Param("nome") String nome,
                                 @Param("categoriaId") Long categoriaId,
                                 Pageable pageable);

    long countByAtivoTrue();
}
