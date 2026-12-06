package br.projetos.allmotors_api.catalogo.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.catalogo.dto.CatalogoVeiculoRequest;
import br.projetos.allmotors_api.catalogo.dto.CatalogoVeiculoResposta;
import br.projetos.allmotors_api.catalogo.model.CatalogoVeiculo;
import br.projetos.allmotors_api.catalogo.repository.CatalogoVeiculoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CatalogoVeiculoService {

    private final CatalogoVeiculoRepository repository;

    @Transactional(readOnly = true)
    public List<CatalogoVeiculoResposta> listar() {
        return repository.findAllByAtivoTrue().stream()
                .map(CatalogoVeiculoResposta::from)
                .toList();
    }

    @Transactional
    public CatalogoVeiculoResposta criar(CatalogoVeiculoRequest request) {
        CatalogoVeiculo veiculo = new CatalogoVeiculo();
        aplicar(veiculo, request);
        return CatalogoVeiculoResposta.from(repository.save(veiculo));
    }

    private void aplicar(CatalogoVeiculo veiculo, CatalogoVeiculoRequest request) {
        veiculo.setModelo(request.modelo().trim());
        veiculo.setCategoria(request.categoria().trim());
        veiculo.setAutonomiaKm(request.autonomiaKm());
        veiculo.setVelocidadeMaxKmh(request.velocidadeMaxKmh());
        veiculo.setPrecoSugerido(request.precoSugerido());
        veiculo.setEstoqueDisponivel(request.estoqueDisponivel());
        veiculo.setAtivo(request.ativo() == null || request.ativo());
    }
}
