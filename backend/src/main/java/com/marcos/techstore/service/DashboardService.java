package com.marcos.techstore.service;

import com.marcos.techstore.domain.Perfil;
import com.marcos.techstore.domain.StatusPedido;
import com.marcos.techstore.dto.PedidoDtos.DashboardResponse;
import com.marcos.techstore.repository.PedidoRepository;
import com.marcos.techstore.repository.ProdutoRepository;
import com.marcos.techstore.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProdutoRepository produtoRepository;
    private final PedidoRepository pedidoRepository;
    private final UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public DashboardResponse resumo() {
        return new DashboardResponse(
                produtoRepository.countByAtivoTrue(),
                pedidoRepository.count(),
                pedidoRepository.countByStatus(StatusPedido.AGUARDANDO_PAGAMENTO),
                pedidoRepository.somarTotalPorStatus(List.of(
                        StatusPedido.PAGO, StatusPedido.ENVIADO, StatusPedido.ENTREGUE)),
                usuarioRepository.countByPerfil(Perfil.USER));
    }
}
