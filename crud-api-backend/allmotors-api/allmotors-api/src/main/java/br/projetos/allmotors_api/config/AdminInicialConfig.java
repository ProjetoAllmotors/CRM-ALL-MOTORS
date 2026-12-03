package br.projetos.allmotors_api.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AdminInicialConfig implements CommandLineRunner {

    private final UsuarioRepository repository;
    private final PasswordEncoder encoder;

    @Value("${app.admin-inicial.email}")
    private String email;

    @Value("${app.admin-inicial.senha}")
    private String senha;

    // Cria o primeiro ADMIN somente se não houver nenhum ADMIN ativo.
    @Override
    public void run(String... args) {
        if (email.isBlank() || senha.isBlank()) return;
        if (repository.countByPerfilAndAtivoTrue(Perfil.ADMIN) > 0) return;

        Usuario admin = new Usuario();
        admin.setNome("Administrador");
        admin.setEmail(email.trim().toLowerCase());
        admin.setSenhaHash(encoder.encode(senha));
        admin.setPerfil(Perfil.ADMIN);
        repository.save(admin);
    }
}
