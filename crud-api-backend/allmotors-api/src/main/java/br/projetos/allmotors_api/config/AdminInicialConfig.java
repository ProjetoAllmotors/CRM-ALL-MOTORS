package br.projetos.allmotors_api.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class AdminInicialConfig implements CommandLineRunner {

    private final UsuarioRepository repository;
    private final PasswordEncoder encoder;

    @Value("${ADMIN_EMAIL:}")
    private String email;

    @Value("${ADMIN_INITIAL_PASSWORD:}")
    private String senha;

    @Override
    public void run(String... args) {
        if (email.isBlank() || senha.isBlank()) return;

        String emailConfigurado = email.trim().toLowerCase(java.util.Locale.ROOT);
        Usuario admin = repository.findByEmailIgnoreCase(emailConfigurado)
                .orElseGet(() -> repository
                        .findFirstByPerfilAndAtivoTrueOrderByIdAsc(Perfil.ADMIN)
                        .orElseGet(() -> new Usuario()));

        if (admin.getId() == null) {
            admin.setNome("Administrador");
        }
        admin.setEmail(emailConfigurado);
        admin.setSenhaHash(encoder.encode(senha));
        admin.setPerfil(Perfil.ADMIN);
        admin.setAtivo(true);
        repository.save(admin);

        log.info("Admin inicial configurado para: {}", emailConfigurado);
    }
}
