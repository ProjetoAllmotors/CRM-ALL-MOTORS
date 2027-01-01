package br.projetos.allmotors_api.proposta.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;

import br.projetos.allmotors_api.catalogo.model.CatalogoVeiculo;
import br.projetos.allmotors_api.catalogo.repository.CatalogoVeiculoRepository;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
import br.projetos.allmotors_api.cliente.model.Cliente;
import br.projetos.allmotors_api.cliente.model.EtapaFunil;
import br.projetos.allmotors_api.cliente.repository.ClienteRepository;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.proposta.dto.PropostaRequest;
import br.projetos.allmotors_api.proposta.model.PropostaStatus;
import br.projetos.allmotors_api.proposta.repository.PropostaRepository;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;

class PropostaServiceTest {

    @Test
    void calculaParcelaPriceEAtualizaEtapaDoCliente() {
        PropostaRepository propostaRepository = mock(PropostaRepository.class);
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        CatalogoVeiculoRepository veiculoRepository = mock(CatalogoVeiculoRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        PropostaService service = new PropostaService(
                propostaRepository, clienteRepository, veiculoRepository, usuarioRepository,
                mock(AtividadeEventPublisher.class));
        Usuario vendedor = usuario();
        Cliente cliente = new Cliente();
        cliente.setId(UUID.randomUUID());
        cliente.setVendedor(vendedor);
        CatalogoVeiculo veiculo = veiculo();

        when(clienteRepository.findById(cliente.getId())).thenReturn(Optional.of(cliente));
        when(veiculoRepository.findById(veiculo.getId())).thenReturn(Optional.of(veiculo));
        when(usuarioRepository.findById(vendedor.getId())).thenReturn(Optional.of(vendedor));
        when(propostaRepository.save(any())).thenAnswer(invocation -> {
            var salva = invocation.<br.projetos.allmotors_api.proposta.model.Proposta>getArgument(0);
            salva.setId(UUID.randomUUID());
            return salva;
        });
        var response = service.gerarProposta(new PropostaRequest(
                cliente.getId(), veiculo.getId(), new BigDecimal("2000.00"), 12, new BigDecimal("0.01")),
                vendedor);

        assertEquals(EtapaFunil.PROPOSTA, cliente.getEtapaFunil());
        assertEquals(new BigDecimal("710.79"), response.valorParcela());
        assertEquals(new BigDecimal("10529.48"), response.valorTotal());
        assertEquals(PropostaStatus.EM_ANALISE, response.status());
        assertEquals(vendedor.getId(), response.vendedorId());
    }

    @Test
    void parcelaSemJurosDivideSaldoEmParcelas() {
        PropostaRepository propostaRepository = mock(PropostaRepository.class);
        ClienteRepository clienteRepository = mock(ClienteRepository.class);
        CatalogoVeiculoRepository veiculoRepository = mock(CatalogoVeiculoRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        PropostaService service = new PropostaService(
                propostaRepository, clienteRepository, veiculoRepository, usuarioRepository,
                mock(AtividadeEventPublisher.class));

        assertEquals(new BigDecimal("2666.67"),
                service.calcularTabelaPrice(new BigDecimal("8000"), BigDecimal.ZERO, 3));
    }

    private Usuario usuario() {
        Usuario usuario = new Usuario();
        usuario.setId(7L);
        usuario.setNome("Vendedor");
        usuario.setPerfil(Perfil.CONSULTOR);
        usuario.setSomenteProprios(true);
        usuario.setAtivo(true);
        return usuario;
    }

    private CatalogoVeiculo veiculo() {
        CatalogoVeiculo veiculo = new CatalogoVeiculo();
        veiculo.setId(UUID.randomUUID());
        veiculo.setModelo("AIMA K1");
        veiculo.setPrecoSugerido(new BigDecimal("10000.00"));
        veiculo.setEstoqueDisponivel(2);
        veiculo.setAtivo(true);
        return veiculo;
    }
}
