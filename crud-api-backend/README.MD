# All Motors | Backend

API da **All Motors**, desenvolvida em **Java 21 com Spring Boot 3**. Centraliza as regras de negócio do sistema de CRM: leads, funil de vendas, clientes, produtos, pedidos, test rides, assistência técnica, pós-venda, dashboard e relatórios.

## Tecnologias

**Núcleo**
- Java 21
- Spring Boot 3 (Web, Data JPA, Validation)
- Hibernate (via Spring Data JPA)
- PostgreSQL como banco de dados
- Flyway para versionamento do schema
- Maven como gerenciador de dependências e build (`./mvnw`)

**Segurança**
- Spring Security
- Autenticação com JWT (biblioteca jjwt)
- Controle de acesso por perfil: `ADMIN` e `FUNCIONARIO`
- Senhas com BCrypt

**Funcionalidades**
- Spring Mail para envio de e-mail de recuperação de senha
- Spring Scheduler para tarefas automáticas (expiração de reservas e propostas, alerta de lead parado)
- OpenPDF para geração de propostas em PDF
- Exportação de relatórios em CSV

**Documentação e testes**
- springdoc-openapi (Swagger UI em `/swagger-ui.html`)
- JUnit 5 e Mockito para testes unitários
- Testcontainers para testes de integração com PostgreSQL

## Perfis de acesso

| Perfil | Descrição |
|---|---|
| `ADMIN` | Acesso total: usuários, configurações, produtos, preços, aprovação de descontos e garantias vencidas, relatórios e metas |
| `FUNCIONARIO` | Acesso operacional: leads, clientes, test rides, propostas, pedidos e ordens de serviço. Vê somente os registros sob sua responsabilidade |

## Responsabilidades

- Autenticação e controle de acesso por perfil
- CRUD de leads, clientes, produtos, pedidos, test rides e ordens de serviço
- Regras do funil de vendas e das transições de status
- Cálculo de métricas do dashboard e metas
- Geração de lembretes de pós-venda e garantias
- Documentação dos endpoints para consumo pelo frontend

## Estrutura

```
backend/
├── src/main/java/br/com/allmotors/
│   ├── common/        # entidade base com auditoria, exceções, DTOs e utilitários
│   ├── config/        # beans, CORS, Swagger e e-mail
│   ├── security/      # filtro JWT e UserDetails
│   ├── perfil/        # enum Perfil (ADMIN, FUNCIONARIO)
│   ├── scheduler/     # tarefas agendadas
│   ├── auth/          # login, JWT e recuperação de senha
│   ├── usuario/       # cadastro de usuários
│   ├── lead/          # leads e funil de vendas
│   ├── cliente/       # clientes e interações
│   ├── produto/       # bicicletas, patinetes e acessórios
│   ├── pedido/        # propostas e pedidos
│   ├── testride/      # agendamento de test rides
│   ├── assistencia/   # ordens de serviço e garantias
│   ├── posvenda/      # lembretes automáticos
│   ├── dashboard/     # indicadores e metas
│   ├── relatorio/     # exportação CSV e PDF
│   ├── notificacao/   # e-mail e alertas
│   └── configuracao/  # parâmetros configuráveis
├── src/main/resources/
│   ├── db/migration/  # scripts Flyway (V1__, V2__...)
│   ├── templates/     # modelos de PDF e e-mail
│   └── application.yml
├── src/test/java/br/com/allmotors/
│   ├── config/
│   ├── security/
│   ├── integracao/    # testes com PostgreSQL via Testcontainers
│   └── <modulo>/      # controller e service
└── pom.xml
```

Cada módulo de negócio segue o mesmo padrão interno: `controller` (endpoints), `service` (regras), `repository` (acesso ao banco), `model` (entidades e enums) e `dto` (objetos de entrada e saída da API).

## Configuração

As variáveis de ambiente necessárias são:

| Variável | Descrição |
|---|---|
| `DB_URL` | URL de conexão com o PostgreSQL |
| `DB_USER` | Usuário do banco |
| `DB_PASSWORD` | Senha do banco |
| `JWT_SECRET` | Chave secreta para assinar os tokens |
| `MAIL_HOST`, `MAIL_USER`, `MAIL_PASSWORD` | Servidor SMTP para recuperação de senha |

Crie um arquivo `.env.example` com esses nomes e nunca versione valores reais.

## Como executar

1. Suba o banco de dados pela pasta `infra/` com Docker.
2. Configure as variáveis de ambiente.
3. Execute:

```bash
./mvnw spring-boot:run
```

A API ficará disponível em `http://localhost:8080` e a documentação em `http://localhost:8080/swagger-ui.html`.

## Testes

```bash
./mvnw test
```

## Status

Em desenvolvimento.