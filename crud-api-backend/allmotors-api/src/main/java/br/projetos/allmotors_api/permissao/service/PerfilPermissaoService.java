package br.projetos.allmotors_api.permissao.service;

import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.common.exception.RegraNegocioException;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.permissao.ModuloPermissao;
import br.projetos.allmotors_api.permissao.dto.AtualizarPerfilPermissoesRequest;
import br.projetos.allmotors_api.permissao.dto.PerfilPermissoesResposta;
import br.projetos.allmotors_api.permissao.model.PerfilPermissao;
import br.projetos.allmotors_api.permissao.repository.PerfilPermissaoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class PerfilPermissaoService {

    private final PerfilPermissaoRepository repository;

    @Transactional(readOnly = true)
    public List<PerfilPermissoesResposta> listar() {
        return Arrays.stream(Perfil.values()).map(this::buscar).toList();
    }

    @Transactional(readOnly = true)
    public PerfilPermissoesResposta buscar(Perfil perfil) {
        List<PerfilPermissao> registros = registrosObrigatorios(perfil);
        EnumMap<ModuloPermissao, Integer> niveis = new EnumMap<>(ModuloPermissao.class);
        boolean somenteProprios = registros.get(0).isSomenteProprios();

        for (PerfilPermissao registro : registros) {
            if (registro.isSomenteProprios() != somenteProprios) {
                throw new IllegalStateException("A regra somente_proprios está inconsistente para " + perfil);
            }
            niveis.put(registro.getModulo(), registro.getNivel());
        }
        return new PerfilPermissoesResposta(perfil, somenteProprios, Map.copyOf(niveis));
    }

    @Transactional(readOnly = true)
    public int nivel(Perfil perfil, ModuloPermissao modulo) {
        if (perfil == Perfil.PENDENTE) return 0;
        return repository.findByPerfilAndModulo(perfil, modulo)
                .orElseThrow(() -> new IllegalStateException(
                        "Permissão não cadastrada para " + perfil + " no módulo " + modulo))
                .getNivel();
    }

    @Transactional(readOnly = true)
    public boolean somenteProprios(Perfil perfil) {
        if (perfil == Perfil.PENDENTE) return true;
        return repository.findByPerfilAndModulo(perfil, ModuloPermissao.ADMIN)
                .orElseThrow(() -> new IllegalStateException("Regra de propriedade não cadastrada para " + perfil))
                .isSomenteProprios();
    }

    public PerfilPermissoesResposta atualizar(
            Perfil perfil,
            AtualizarPerfilPermissoesRequest request) {
        if (perfil == Perfil.ADMIN || perfil == Perfil.PENDENTE) {
            throw new RegraNegocioException("A matriz do perfil não pode ser alterada");
        }
        if (request.permissoes().size() != ModuloPermissao.values().length
                || Arrays.stream(ModuloPermissao.values()).anyMatch(modulo -> !request.permissoes().containsKey(modulo))) {
            throw new RegraNegocioException("Informe um nível para cada módulo");
        }
        if (request.permissoes().values().stream().anyMatch(nivel -> nivel == null || nivel < 0 || nivel > 3)) {
            throw new RegraNegocioException("Os níveis de permissão devem estar entre 0 e 3");
        }
        if (request.permissoes().get(ModuloPermissao.ADMIN) != 0) {
            throw new RegraNegocioException("O módulo ADMIN é exclusivo do perfil ADMIN");
        }

        List<PerfilPermissao> registros = registrosObrigatorios(perfil);
        for (PerfilPermissao registro : registros) {
            registro.setNivel(request.permissoes().get(registro.getModulo()));
            registro.setSomenteProprios(request.somenteProprios());
        }
        repository.saveAll(registros);
        return buscar(perfil);
    }

    private List<PerfilPermissao> registrosObrigatorios(Perfil perfil) {
        List<PerfilPermissao> registros = repository.findByPerfilOrderByModulo(perfil);
        if (registros.size() != ModuloPermissao.values().length) {
            throw new IllegalStateException("Matriz de permissões incompleta para " + perfil);
        }
        return registros;
    }
}
