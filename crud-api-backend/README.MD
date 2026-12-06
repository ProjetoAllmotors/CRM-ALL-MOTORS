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
| `DB_PASS` | Senha do banco |
| `JWT_SECRET` | Segredo aleatório de pelo menos 32 bytes para assinar tokens |
| `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` | Credenciais opcionais do primeiro administrador |
| `CORS_ALLOWED_ORIGINS` | Origens web permitidas no perfil `prod` (separadas por vírgula) |
| `MAIL_HOST`, `MAIL_USER`, `MAIL_PASSWORD` | Servidor SMTP para recuperação de senha |

Use `.env.example` como referência para configurar o ambiente e nunca versione credenciais reais.
O perfil local `dev` é ativado por padrão. Para produção, defina `SPRING_PROFILES_ACTIVE=prod`
e forneça `DB_URL`, `DB_USER`, `DB_PASS`, `JWT_SECRET` e `CORS_ALLOWED_ORIGINS`; esses valores
não possuem fallback no perfil `prod`. A documentação Swagger fica desativada em produção.
O backend aceita login em `POST /api/v1/auth/login`; os endpoints de usuários exigem JWT
e perfil `ADMIN`. O token tem validade de duas horas em `dev` e uma hora em `prod`.

## Módulos comerciais

Os endpoints abaixo exigem JWT. O ADMIN vê a operação consolidada; funcionários veem
apenas clientes, test rides, propostas, pedidos e follow-ups da própria carteira.
A API obtém a identidade do usuário a partir do token.

| Método | Endpoint | Uso |
|---|---|---|
| `GET`, `POST` | `/api/v1/clientes` | Listar a carteira ou criar um cliente/lead |
| `PATCH` | `/api/v1/clientes/{id}/etapa?etapa=TEST_RIDE` | Mover o lead no funil |
| `GET` | `/api/v1/catalogo` | Listar veículos ativos |
| `POST` | `/api/v1/catalogo` | Cadastrar veículo (ADMIN) |
| `GET`, `POST` | `/api/v1/test-rides` | Consultar agenda ou agendar test ride |
| `GET`, `POST` | `/api/v1/propostas` | Consultar propostas ou gerar uma proposta |
| `POST` | `/api/v1/pedidos/fechar?propostaId=...&formaPagamento=PIX` | Fechar proposta e baixar estoque |
| `POST` | `/api/v1/pedidos/{id}/entrega` | Confirmar entrega |
| `GET`, `POST` | `/api/v1/followups` | Listar ou criar acompanhamentos |
| `PATCH` | `/api/v1/followups/{id}/concluir` | Concluir acompanhamento |
| `GET` | `/api/v1/dashboard/resumo` | Consultar métricas conforme o perfil |

O agendamento conflita com outro test ride AGENDADO do mesmo veículo dentro da janela
de uma hora. Propostas calculam parcelas pela Tabela Price e avançam o cliente para
`PROPOSTA`; os agendamentos avançam para `TEST_RIDE`.

## Como executar

1. Na raiz do projeto, suba o banco de dados com Docker Compose:

```bash
docker compose up -d
```

2. Configure as variáveis de ambiente, se necessário.
3. Na pasta `crud-api-backend/allmotors-api/`, execute:

```bash
./mvnw spring-boot:run
```

A API ficará disponível em `http://localhost:8080`. A documentação Swagger fica desativada
no perfil `prod` e, neste momento, não há dependência de documentação incluída no projeto.

## Deploy em container

O [Dockerfile](./allmotors-api/Dockerfile) gera a aplicação com Java 21 e executa o JAR como usuário sem privilégios.
Na raiz do repositório, copie [`.env.prod.example`](../.env.prod.example) para `.env`, preencha as credenciais
e inicie os serviços com:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

O PostgreSQL fica apenas na rede interna do Compose; Caddy publica as portas 80 e 443
e provisiona HTTPS automaticamente para `api.crm.allmotorsbrasil.com.br`. A API publica
somente o health check em `/actuator/health` sem autenticação; o restante exige JWT.

## Testes

```bash
./mvnw test
```

## Status

Em desenvolvimento.