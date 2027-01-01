package br.projetos.allmotors_api.permissao.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.permissao.ModuloPermissao;
import br.projetos.allmotors_api.permissao.model.PerfilPermissao;

public interface PerfilPermissaoRepository extends JpaRepository<PerfilPermissao, Long> {

    List<PerfilPermissao> findByPerfilOrderByModulo(Perfil perfil);

    Optional<PerfilPermissao> findByPerfilAndModulo(Perfil perfil, ModuloPermissao modulo);
}
