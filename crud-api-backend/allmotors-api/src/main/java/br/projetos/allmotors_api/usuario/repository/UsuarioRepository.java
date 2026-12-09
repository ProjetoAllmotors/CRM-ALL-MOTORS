package br.projetos.allmotors_api.usuario.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    long countByPerfilAndAtivoTrue(Perfil perfil);

    Optional<Usuario> findFirstByPerfilAndAtivoTrueOrderByIdAsc(Perfil perfil);

    @Query("""
            select u from Usuario u
            where (cast(:termo as string) is null
                    or lower(u.nome) like lower(concat('%', cast(:termo as string), '%'))
                    or lower(u.email) like lower(concat('%', cast(:termo as string), '%')))
                and (cast(:perfil as string) is null or u.perfil = :perfil)
                and (:ativo is null or u.ativo = :ativo)
            """)
    Page<Usuario> buscar(@Param("termo") String termo,
                @Param("perfil") Perfil perfil,
                @Param("ativo") Boolean ativo,
                Pageable pageable);
}