package br.projetos.allmotors_api.usuario.service;

import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.common.dto.PaginaResposta;
import br.projetos.allmotors_api.common.exception.ConflitoException;
import br.projetos.allmotors_api.common.exception.RecursoNaoEncontradoException;
import br.projetos.allmotors_api.common.exception.RegraNegocioException;
import br.projetos.allmotors_api.atividade.dto.VendedorAtividadeResposta;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.dto.UsuarioAtualizacaoRequest;
import br.projetos.allmotors_api.usuario.dto.UsuarioCriacaoRequest;
import br.projetos.allmotors_api.usuario.dto.UsuarioResposta;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class UsuarioService {

    private final UsuarioRepository repository;
    private final PasswordEncoder encoder;

    public UsuarioResposta criar(UsuarioCriacaoRequest req, Long operadorId) {
        String email = normalizarEmail(req.email());
        if (repository.existsByEmailIgnoreCase(email)) {
            throw new ConflitoException("E-mail já cadastrado");
        }

        Usuario u = new Usuario();
        u.setNome(req.nome().trim());
        u.setEmail(email);
        u.setSenhaHash(encoder.encode(req.senha()));
        u.setPerfil(req.perfil());
        u.setTelefone(req.telefone());
        u.setCriadoPor(operadorId);
        u.setAlteradoPor(operadorId);

        return UsuarioResposta.from(repository.save(u));
    }

    @Transactional(readOnly = true)
    public PaginaResposta<UsuarioResposta> listar(String termo, Perfil perfil, Boolean ativo, Pageable pageable) {
        String busca = (termo == null || termo.isBlank()) ? null : termo.trim();
        return PaginaResposta.de(repository.buscar(busca, perfil, ativo, pageable).map(UsuarioResposta::from));
    }

    @Transactional(readOnly = true)
    public PaginaResposta<VendedorAtividadeResposta> listarNomesParaAtividades(Pageable pageable) {
        return PaginaResposta.de(repository.buscar(null, null, null, pageable)
                .map(usuario -> new VendedorAtividadeResposta(usuario.getId(), usuario.getNome())));
    }

    @Transactional(readOnly = true)
    public UsuarioResposta buscarPorId(Long id) {
        return UsuarioResposta.from(encontrar(id));
    }

    public UsuarioResposta atualizar(Long id, UsuarioAtualizacaoRequest req, Long operadorId) {
        Usuario u = encontrar(id);
        String email = normalizarEmail(req.email());

        if (repository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new ConflitoException("E-mail já cadastrado");
        }
        if (u.getPerfil() == Perfil.ADMIN && req.perfil() != Perfil.ADMIN) {
            validarNaoEhUltimoAdmin(u, "Não é possível rebaixar o último ADMIN ativo");
        }

        u.setNome(req.nome().trim());
        u.setEmail(email);
        u.setPerfil(req.perfil());
        u.setTelefone(req.telefone());
        u.setAlteradoPor(operadorId);

        return UsuarioResposta.from(u);
    }

    public UsuarioResposta alterarStatus(Long id, boolean ativo, Long operadorId) {
        Usuario u = encontrar(id);

        if (!ativo) {
            if (id.equals(operadorId)) {
                throw new RegraNegocioException("Você não pode inativar a própria conta");
            }
            validarNaoEhUltimoAdmin(u, "Não é possível inativar o último ADMIN ativo");
        }

        u.setAtivo(ativo);
        u.setAlteradoPor(operadorId);
        return UsuarioResposta.from(u);
    }

    public void redefinirSenha(Long id, String novaSenha, Long operadorId) {
        Usuario u = encontrar(id);
        u.setSenhaHash(encoder.encode(novaSenha));
        u.setAlteradoPor(operadorId);
    }

    // Regra RN-01: o sistema nunca pode ficar sem nenhum ADMIN ativo.
    private void validarNaoEhUltimoAdmin(Usuario u, String mensagem) {
        boolean ehAdminAtivo = u.getPerfil() == Perfil.ADMIN && u.isAtivo();
        if (ehAdminAtivo && repository.countByPerfilAndAtivoTrue(Perfil.ADMIN) <= 1) {
            throw new RegraNegocioException(mensagem);
        }
    }

    private Usuario encontrar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado"));
    }

    private String normalizarEmail(String email) {
        return email.trim().toLowerCase();
    }
}
