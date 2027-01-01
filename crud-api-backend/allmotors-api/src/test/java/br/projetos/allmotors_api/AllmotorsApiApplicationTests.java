package br.projetos.allmotors_api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import br.projetos.allmotors_api.atividade.TipoAtividade;
import br.projetos.allmotors_api.atividade.service.AtividadeEventPublisher;
import br.projetos.allmotors_api.atividade.service.AtividadeVendedorService;
import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:allmotors-test",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.flyway.enabled=false",
        "api.security.token.secret=test-secret-at-least-32-characters",
        "api.security.token.expiration-ms=7200000",
        "app.cors.allowed-origins=http://localhost:5173"
})
class AllmotorsApiApplicationTests {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private AtividadeEventPublisher atividadeEventPublisher;

    @Autowired
    private AtividadeVendedorService atividadeVendedorService;

    @Autowired
    private PlatformTransactionManager transactionManager;

	@Test
	void contextLoads() {
	}

    @Test
    void eventoEListagemSaoAtomicosComATransacaoDeNegocio() {
        TransactionTemplate transaction = new TransactionTemplate(transactionManager);
        Usuario usuario = transaction.execute(status -> {
            Usuario novo = new Usuario();
            novo.setNome("Audit Test");
            novo.setEmail(UUID.randomUUID() + "@example.test");
            novo.setSenhaHash("hash-de-teste");
            novo.setPerfil(Perfil.CONSULTOR);
            return usuarioRepository.save(novo);
        });
        assertNotNull(usuario);

        long atividadesAntes = atividadeVendedorService
                .listar(usuario.getId(), null, null, null, PageRequest.of(0, 20)).totalElementos();
        transaction.executeWithoutResult(status -> atividadeEventPublisher.publicar(
                usuario, null, TipoAtividade.LEAD_CRIADO, "CLIENTE", "cliente-test",
                "Lead criado.", Map.of("etapa", "NOVO_LEAD")));
        var atividades = atividadeVendedorService.listar(
                usuario.getId(), null, null, null,
                PageRequest.of(0, 20, Sort.by(Sort.Order.desc("criadoEm"), Sort.Order.desc("id"))));
        assertEquals(atividadesAntes + 1, atividades.totalElementos());
        assertEquals("Audit Test", atividades.conteudo().get(0).usuarioNome());

        assertThrows(IllegalStateException.class, () -> transaction.executeWithoutResult(status -> {
            atividadeEventPublisher.publicar(
                    usuario, null, TipoAtividade.LEAD_EDITADO, "CLIENTE", "cliente-test",
                    "Lead editado.", Map.of("etapa", "QUALIFICACAO"));
            throw new IllegalStateException("rollback esperado");
        }));
        assertEquals(atividadesAntes + 1, atividadeVendedorService
                .listar(usuario.getId(), null, null, null, PageRequest.of(0, 20)).totalElementos());
    }

}