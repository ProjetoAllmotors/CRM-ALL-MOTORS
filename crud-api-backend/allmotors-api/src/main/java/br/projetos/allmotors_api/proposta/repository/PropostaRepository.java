package br.projetos.allmotors_api.proposta.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import br.projetos.allmotors_api.proposta.model.Proposta;
import br.projetos.allmotors_api.proposta.model.PropostaStatus;

public interface PropostaRepository extends JpaRepository<Proposta, UUID> {

    List<Proposta> findAllByOrderByCriadoEmDesc();

    List<Proposta> findAllByVendedor_IdOrderByCriadoEmDesc(Long vendedorId);

    long countByStatus(PropostaStatus status);

    long countByVendedor_IdAndStatus(Long vendedorId, PropostaStatus status);
}
