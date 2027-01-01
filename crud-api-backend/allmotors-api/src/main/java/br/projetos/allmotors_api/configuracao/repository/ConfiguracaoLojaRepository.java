package br.projetos.allmotors_api.configuracao.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.projetos.allmotors_api.configuracao.model.ConfiguracaoLoja;

public interface ConfiguracaoLojaRepository extends JpaRepository<ConfiguracaoLoja, Short> {

    Optional<ConfiguracaoLoja> findFirstByOrderByIdAsc();
}
