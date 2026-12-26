package com.marcos.techstore.exception;

/** Erro de regra de negocio (ex.: estoque insuficiente, cupom invalido). Vira HTTP 422. */
public class RegraDeNegocioException extends RuntimeException {
    public RegraDeNegocioException(String mensagem) {
        super(mensagem);
    }
}
