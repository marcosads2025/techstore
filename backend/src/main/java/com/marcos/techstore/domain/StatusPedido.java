package com.marcos.techstore.domain;

/** Ciclo de vida de um pedido da loja. */
public enum StatusPedido {
    AGUARDANDO_PAGAMENTO,
    PAGO,
    ENVIADO,
    ENTREGUE,
    CANCELADO
}
