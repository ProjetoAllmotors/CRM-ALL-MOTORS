package br.projetos.allmotors_api.followup.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import br.projetos.allmotors_api.followup.model.Followup;

public interface FollowupRepository extends JpaRepository<Followup, UUID> {

    List<Followup> findAllByOrderByAgendadoParaAsc();

    List<Followup> findAllByVendedor_IdOrderByAgendadoParaAsc(Long vendedorId);
}
