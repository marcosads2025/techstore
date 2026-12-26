package com.marcos.techstore.service;

import com.marcos.techstore.domain.Categoria;
import com.marcos.techstore.domain.Produto;
import com.marcos.techstore.dto.CatalogoDtos.CategoriaRequest;
import com.marcos.techstore.dto.CatalogoDtos.CategoriaResponse;
import com.marcos.techstore.dto.CatalogoDtos.ProdutoRequest;
import com.marcos.techstore.dto.CatalogoDtos.ProdutoResponse;
import com.marcos.techstore.exception.RecursoNaoEncontradoException;
import com.marcos.techstore.exception.RegraDeNegocioException;
import com.marcos.techstore.repository.CategoriaRepository;
import com.marcos.techstore.repository.ProdutoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CatalogoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;

    @Transactional(readOnly = true)
    public Page<ProdutoResponse> listarProdutos(String nome, Long categoriaId, Pageable pageable) {
        String filtro = (nome == null || nome.isBlank()) ? null : nome.trim();
        return produtoRepository.buscarCatalogo(filtro, categoriaId, pageable)
                .map(ProdutoResponse::de);
    }

    @Transactional(readOnly = true)
    public ProdutoResponse buscarProduto(Long id) {
        return ProdutoResponse.de(produtoOu404(id));
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listarCategorias() {
        return categoriaRepository.findAll().stream().map(CategoriaResponse::de).toList();
    }

    // ---------- Administracao ----------

    @Transactional
    public CategoriaResponse criarCategoria(CategoriaRequest request) {
        if (categoriaRepository.findByNomeIgnoreCase(request.nome().trim()).isPresent()) {
            throw new RegraDeNegocioException("Ja existe uma categoria com este nome");
        }
        Categoria categoria = Categoria.builder()
                .nome(request.nome().trim())
                .descricao(request.descricao())
                .build();
        return CategoriaResponse.de(categoriaRepository.save(categoria));
    }

    @Transactional
    public ProdutoResponse criarProduto(ProdutoRequest request) {
        Produto produto = new Produto();
        preencher(produto, request);
        produto.setCriadoEm(LocalDateTime.now());
        return ProdutoResponse.de(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoResponse atualizarProduto(Long id, ProdutoRequest request) {
        Produto produto = produtoOu404(id);
        preencher(produto, request);
        return ProdutoResponse.de(produtoRepository.save(produto));
    }

    /** Exclusao logica: o produto sai do catalogo, mas o historico de pedidos permanece. */
    @Transactional
    public void desativarProduto(Long id) {
        Produto produto = produtoOu404(id);
        produto.setAtivo(false);
        produtoRepository.save(produto);
    }

    private void preencher(Produto produto, ProdutoRequest request) {
        Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Categoria nao encontrada: " + request.categoriaId()));
        produto.setNome(request.nome().trim());
        produto.setDescricao(request.descricao());
        produto.setPreco(request.preco());
        produto.setEstoque(request.estoque());
        produto.setImagemUrl(request.imagemUrl());
        produto.setAtivo(request.ativo() == null || request.ativo());
        produto.setCategoria(categoria);
    }

    private Produto produtoOu404(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto nao encontrado: " + id));
    }
}
