package br.projetos.allmotors_api.atividade.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import br.projetos.allmotors_api.atividade.AtividadeRegistradaEvent;
import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.model.AtividadeVendedor;
import br.projetos.allmotors_api.atividade.repository.AtividadeVendedorRepository;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;

class AtividadeEventListenerTest {

    @Test
    void persisteEventoComTimestampDeServidorEExigeTransacaoObrigatoria() throws Exception {
        AtividadeVendedorRepository repository = mock(AtividadeVendedorRepository.class);
        UsuarioRepository usuarioRepository = mock(UsuarioRepository.class);
        Usuario usuario = new Usuario();
        usuario.setId(12L);
        usuario.setPerfil(Perfil.CONSULTOR);
        when(usuarioRepository.getReferenceById(12L)).thenReturn(usuario);
        AtividadeEventListener listener = new AtividadeEventListener(repository, usuarioRepository);
        Instant antes = Instant.now();

        listener.registrar(new AtividadeRegistradaEvent(
                12L, UUID.randomUUID(), TipoAtividade.LEAD_CRIADO, "CLIENTE",
                "cliente-1", "Lead criado.", Map.of("etapa", "NOVO_LEAD"), true));

        ArgumentCaptor<AtividadeVendedor> captor = ArgumentCaptor.forClass(AtividadeVendedor.class);
        verify(repository).save(captor.capture());
        AtividadeVendedor atividade = captor.getValue();
        assertEquals(usuario, atividade.getUsuario());
        assertEquals(TipoAtividade.LEAD_CRIADO, atividade.getTipoEvento());
        assertEquals("Lead criado.", atividade.getDescricao());
        assertEquals("NOVO_LEAD", atividade.getMetadataJson().get("etapa"));
        assertNotNull(atividade.getCriadoEm());
        org.junit.jupiter.api.Assertions.assertFalse(atividade.getCriadoEm().isBefore(antes));
        assertEquals(Propagation.MANDATORY,
                AtividadeEventListener.class.getMethod("registrar", AtividadeRegistradaEvent.class)
                        .getAnnotation(Transactional.class).propagation());
    }
}
