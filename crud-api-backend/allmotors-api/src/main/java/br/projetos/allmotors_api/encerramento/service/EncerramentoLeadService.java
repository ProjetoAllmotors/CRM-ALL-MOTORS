package br.projetos.allmotors_api.encerramento.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.encerramento.dto.EncerramentoLeadRequest;
import br.projetos.allmotors_api.encerramento.dto.EncerramentoLeadResposta;
import br.projetos.allmotors_api.encerramento.model.EncerramentoLead;
import br.projetos.allmotors_api.encerramento.repository.EncerramentoLeadRepository;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EncerramentoLeadService {
    private final EncerramentoLeadRepository repository;
    private final ClienteRepository clienteRepository;

    @Transactional
    public EncerramentoLeadResposta registrar(EncerramentoLeadRequest request, Usuario autenticado) {
        EncerramentoLead encerramento = new EncerramentoLead();
        if (request.clienteId() != null) {
            var cliente = clienteRepository.findById(request.clienteId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
            if (autenticado.getPerfil() != Perfil.ADMIN
                    && (cliente.getVendedor() == null
                            || !cliente.getVendedor().getId().equals(autenticado.getId()))) {
                throw new RecursoNaoEncontradoException("Cliente não encontrado.");
            }
            encerramento.setCliente(cliente);
            encerramento.setClienteNome(cliente.getNome());
            encerramento.setEtapaFunil(cliente.getEtapaFunil());
        } else {
            encerramento.setClienteNome(request.clienteNome().trim());
            encerramento.setEtapaFunil(request.etapaFunil() == null ? EtapaFunil.QUALIFICACAO : request.etapaFunil());
        }
        encerramento.setMotivo(request.motivo().trim());
        encerramento.setJustificativa(request.justificativa().trim());
        encerramento.setVendedor(autenticado);
        return EncerramentoLeadResposta.from(repository.save(encerramento));
    }

    @Transactional(readOnly = true)
    public List<EncerramentoLeadResposta> listar(Usuario autenticado) {
        var itens = autenticado.getPerfil() == Perfil.ADMIN
                ? repository.findAllByOrderByCriadoEmDesc()
                : repository.findAllByVendedor_IdOrderByCriadoEmDesc(autenticado.getId());
        return itens.stream().map(EncerramentoLeadResposta::from).toList();
    }
}
