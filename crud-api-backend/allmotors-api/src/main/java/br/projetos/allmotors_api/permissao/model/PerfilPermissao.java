package br.projetos.allmotors_api.permissao.model;

import br.projetos.allmotors_api.perfil.Perfil;
import br.projetos.allmotors_api.permissao.ModuloPermissao;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "perfil_permissao", uniqueConstraints = {
        @UniqueConstraint(name = "uk_perfil_permissao", columnNames = {"perfil", "modulo"})
})
@Getter
@Setter
@NoArgsConstructor
public class PerfilPermissao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Perfil perfil;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ModuloPermissao modulo;

    @Column(nullable = false)
    private int nivel;

    @Column(name = "somente_proprios", nullable = false)
    private boolean somenteProprios;
}
