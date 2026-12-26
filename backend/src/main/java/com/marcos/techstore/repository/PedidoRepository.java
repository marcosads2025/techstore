package com.marcos.techstore.repository;

import com.marcos.techstore.domain.Pedido;
import com.marcos.techstore.domain.StatusPedido;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    Page<Pedido> findByUsuarioIdOrderByCriadoEmDesc(Long usuarioId, Pageable pageable);

    Optional<Pedido> findByIdAndUsuarioId(Long id, Long usuarioId);

    Page<Pedido> findAllByOrderByCriadoEmDesc(Pageable pageable);

    long countByStatus(StatusPedido status);

    /** Soma dos pedidos pagos/enviados/entregues (faturamento do painel). */
    @Query("SELECT COALESCE(SUM(p.total), 0) FROM Pedido p WHERE p.status IN :status")
    BigDecimal somarTotalPorStatus(List<StatusPedido> status);
}
