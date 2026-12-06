package br.projetos.allmotors_api.catalogo.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import br.projetos.allmotors_api.catalogo.model.CatalogoVeiculo;

public interface CatalogoVeiculoRepository extends JpaRepository<CatalogoVeiculo, UUID> {

    List<CatalogoVeiculo> findAllByAtivoTrue();
}
