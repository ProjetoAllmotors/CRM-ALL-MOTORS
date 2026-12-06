package br.projetos.allmotors_api.testride.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import br.projetos.allmotors_api.testride.model.TestRide;
import br.projetos.allmotors_api.testride.model.TestRideStatus;

public interface TestRideRepository extends JpaRepository<TestRide, UUID> {

    boolean existsByVeiculo_IdAndStatusAndDataAgendadaBetween(
            UUID veiculoId,
            TestRideStatus status,
            LocalDateTime inicio,
            LocalDateTime fim);

    List<TestRide> findAllByOrderByDataAgendadaAsc();

    List<TestRide> findAllByVendedor_IdOrderByDataAgendadaAsc(Long vendedorId);

    long countByStatus(TestRideStatus status);

    long countByVendedor_IdAndStatus(Long vendedorId, TestRideStatus status);
}
