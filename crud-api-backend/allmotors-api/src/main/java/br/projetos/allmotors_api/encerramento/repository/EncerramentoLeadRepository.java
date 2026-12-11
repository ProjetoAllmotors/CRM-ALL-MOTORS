package br.projetos.allmotors_api.encerramento.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import br.projetos.allmotors_api.encerramento.model.EncerramentoLead;

public interface EncerramentoLeadRepository extends JpaRepository<EncerramentoLead, UUID> {
    List<EncerramentoLead> findAllByOrderByCriadoEmDesc();
    List<EncerramentoLead> findAllByVendedor_IdOrderByCriadoEmDesc(Long vendedorId);
}
