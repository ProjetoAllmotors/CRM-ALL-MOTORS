package br.projetos.allmotors_api.atividade.service;

import java.time.Instant;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.dto.AtividadeVendedorResposta;
import br.projetos.allmotors_api.atividade.repository.AtividadeVendedorRepository;
import br.projetos.allmotors_api.common.dto.PaginaResposta;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AtividadeVendedorService {

    private final AtividadeVendedorRepository repository;

    @Transactional(readOnly = true)
    public PaginaResposta<AtividadeVendedorResposta> listar(
            Long usuarioId,
            TipoAtividade tipoEvento,
            Instant dataInicio,
            Instant dataFim,
            Pageable pageable) {
        if (dataInicio != null && dataFim != null && dataInicio.isAfter(dataFim)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "dataInicio deve ser anterior ou igual a dataFim.");
        }
        return PaginaResposta.de(repository.buscar(usuarioId, tipoEvento, dataInicio, dataFim, pageable));
    }
}
