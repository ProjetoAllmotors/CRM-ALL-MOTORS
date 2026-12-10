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

    @Value("${ADMIN_RESET:false}")
    private boolean resetAdmin;

    @Override
    public void run(String... args) {
        if (email.isBlank() || senha.isBlank()) return;

        String emailConfigurado = email.trim().toLowerCase(java.util.Locale.ROOT);
        if (repository.countByPerfilAndAtivoTrue(Perfil.ADMIN) > 0 && !resetAdmin) {
            return;
        }

        var usuarioConfigurado = repository.findByEmailIgnoreCase(emailConfigurado);
        Usuario admin;

        if (usuarioConfigurado.isPresent()) {
            admin = usuarioConfigurado.get();
            if (admin.getPerfil() != Perfil.ADMIN) {
                log.warn("A conta configurada no ADMIN_EMAIL não é ADMIN; nenhuma alteração foi feita");
                return;
            }
            if (resetAdmin) {
                admin.setAtivo(true);
            }
        } else {
            if (resetAdmin) {
                log.warn("ADMIN_RESET não encontrou uma conta ADMIN com o ADMIN_EMAIL configurado");
                return;
            }
            admin = new Usuario();
            admin.setNome("Administrador");
            admin.setEmail(emailConfigurado);
        }

        admin.setSenhaHash(encoder.encode(senha));
        admin.setPerfil(Perfil.ADMIN);
        admin.setAtivo(true);
        repository.save(admin);

        log.info("Admin inicial configurado para: {}", emailConfigurado);
    }
}
