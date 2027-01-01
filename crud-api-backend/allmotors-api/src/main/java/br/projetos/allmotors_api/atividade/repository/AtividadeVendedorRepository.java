package br.projetos.allmotors_api.atividade.repository;

import java.time.Instant;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.dto.AtividadeVendedorResposta;
import br.projetos.allmotors_api.atividade.model.AtividadeVendedor;

public interface AtividadeVendedorRepository extends JpaRepository<AtividadeVendedor, Long> {

    @Query(value = """
            select new br.projetos.allmotors_api.atividade.dto.AtividadeVendedorResposta(
                a.id, a.usuario.id, a.usuario.nome, a.clienteId, c.nome,
                a.tipoEvento, a.entidadeOrigem, a.entidadeId, a.descricao,
                a.metadataJson, a.visivelTimeline, a.criadoEm)
            from AtividadeVendedor a
            left join Cliente c on c.id = a.clienteId
            where (:usuarioId is null or a.usuario.id = :usuarioId)
                and (:tipoEvento is null or a.tipoEvento = :tipoEvento)
                and (:dataInicio is null or a.criadoEm >= :dataInicio)
                and (:dataFim is null or a.criadoEm <= :dataFim)
            """,
            countQuery = """
            select count(a)
            from AtividadeVendedor a
            where (:usuarioId is null or a.usuario.id = :usuarioId)
                and (:tipoEvento is null or a.tipoEvento = :tipoEvento)
                and (:dataInicio is null or a.criadoEm >= :dataInicio)
                and (:dataFim is null or a.criadoEm <= :dataFim)
            """)
    Page<AtividadeVendedorResposta> buscar(
            @Param("usuarioId") Long usuarioId,
            @Param("tipoEvento") TipoAtividade tipoEvento,
            @Param("dataInicio") Instant dataInicio,
            @Param("dataFim") Instant dataFim,
            Pageable pageable);
}
