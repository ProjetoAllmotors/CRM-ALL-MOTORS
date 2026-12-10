package br.projetos.allmotors_api.config;

import java.util.Locale;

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
public class VendedorInicialConfig implements CommandLineRunner {

    private final UsuarioRepository repository;
    private final PasswordEncoder encoder;

    @Value("${VENDEDOR_EMAIL:}")
    private String email;

    @Value("${VENDEDOR_INITIAL_PASSWORD:}")
    private String senha;

    @Value("${VENDEDOR_RESET:false}")
    private boolean resetVendedor;

    @Override
    public void run(String... args) {
        if (email.isBlank() || senha.isBlank()) return;

        String emailConfigurado = email.trim().toLowerCase(Locale.ROOT);
        var usuarioConfigurado = repository.findByEmailIgnoreCase(emailConfigurado);

        if (usuarioConfigurado.isPresent()) {
            Usuario vendedor = usuarioConfigurado.get();
            if (vendedor.getPerfil() != Perfil.FUNCIONARIO) {
                log.warn("A conta configurada no VENDEDOR_EMAIL não é FUNCIONARIO; nenhuma alteração foi feita");
                return;
            }
            if (resetVendedor) {
                vendedor.setSenhaHash(encoder.encode(senha));
                vendedor.setNome("Rafael Mendes");
                vendedor.setAtivo(true);
                repository.save(vendedor);
                log.info("Vendedor inicial configurado para: {}", emailConfigurado);
            }
            return;
        }

        Usuario vendedor = new Usuario();
        vendedor.setNome("Rafael Mendes");
        vendedor.setEmail(emailConfigurado);
        vendedor.setSenhaHash(encoder.encode(senha));
        vendedor.setPerfil(Perfil.FUNCIONARIO);
        vendedor.setAtivo(true);
        repository.save(vendedor);

        log.info("Vendedor inicial configurado para: {}", emailConfigurado);
    }
}
