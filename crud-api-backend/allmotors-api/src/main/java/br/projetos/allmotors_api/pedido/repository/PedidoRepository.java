package br.projetos.allmotors_api.pedido.repository;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.projetos.allmotors_api.pedido.model.Pedido;

public interface PedidoRepository extends JpaRepository<Pedido, UUID> {

    boolean existsByPropostaId(UUID propostaId);

    List<Pedido> findAllByOrderByDataFaturamentoDesc();

    List<Pedido> findAllByVendedor_IdOrderByDataFaturamentoDesc(Long vendedorId);

    @Query("SELECT COALESCE(SUM(p.valorFinal), 0) FROM Pedido p WHERE p.statusEntrega <> 'CANCELADO'")
    Optional<BigDecimal> somarFaturamentoTotal();

    long countByVendedor_Id(Long vendedorId);

    @Query("SELECT COALESCE(SUM(p.valorFinal), 0) FROM Pedido p "
            + "WHERE p.statusEntrega <> 'CANCELADO' AND p.vendedor.id = :vendedorId")
    Optional<BigDecimal> somarFaturamentoPorVendedor(@Param("vendedorId") Long vendedorId);
}
