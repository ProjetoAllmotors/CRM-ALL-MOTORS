package br.projetos.allmotors_api.cliente.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import java.util.List;

public interface ClienteRepository extends JpaRepository<Cliente, UUID> {

    boolean existsByCpfCnpj(String cpfCnpj);

    boolean existsByCpfCnpjAndIdNot(String cpfCnpj, UUID id);

    List<Cliente> findAllByVendedor_Id(Long vendedorId);

    List<Cliente> findAllByDataNascimentoNotNull();

    long countByEtapaFunil(EtapaFunil etapaFunil);

    long countByVendedor_Id(Long vendedorId);

    long countByVendedor_IdAndEtapaFunil(Long vendedorId, EtapaFunil etapaFunil);
}
