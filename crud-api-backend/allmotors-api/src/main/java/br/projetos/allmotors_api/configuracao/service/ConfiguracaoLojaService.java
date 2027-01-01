package br.projetos.allmotors_api.configuracao.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.configuracao.dto.ConfiguracaoLojaRequest;
import br.projetos.allmotors_api.configuracao.dto.ConfiguracaoLojaResposta;
import br.projetos.allmotors_api.configuracao.model.ConfiguracaoLoja;
import br.projetos.allmotors_api.configuracao.repository.ConfiguracaoLojaRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class ConfiguracaoLojaService {

    private final ConfiguracaoLojaRepository repository;

    @Transactional(readOnly = true)
    public ConfiguracaoLojaResposta buscar() {
        return ConfiguracaoLojaResposta.from(encontrarConfiguracao());
    }

    public ConfiguracaoLojaResposta atualizar(ConfiguracaoLojaRequest request) {
        ConfiguracaoLoja configuracao = encontrarConfiguracao();
        configuracao.setDescontoAlcadaPct(request.descontoAlcadaPct());
        configuracao.setValidadePropostaDias(request.validadePropostaDias());
        configuracao.setPrazoReservaDias(request.prazoReservaDias());
        configuracao.setSlaPrimeiraRespostaMin(request.slaPrimeiraRespostaMin());
        configuracao.setSlaP1Horas(request.slaP1Horas());
        configuracao.setSlaP2Horas(request.slaP2Horas());
        configuracao.setSlaP3Horas(request.slaP3Horas());
        return ConfiguracaoLojaResposta.from(configuracao);
    }

    private ConfiguracaoLoja encontrarConfiguracao() {
        return repository.findFirstByOrderByIdAsc()
                .orElseThrow(() -> new IllegalStateException("Configuração inicial da loja não encontrada"));
    }
}
