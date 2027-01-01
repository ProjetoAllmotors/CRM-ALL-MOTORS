# All Motors | Backend

API do CRM All Motors, desenvolvida com Java 21 e Spring Boot 4.2. O backend centraliza autenticação, usuários, clientes e funil de vendas, catálogo de veículos, test rides, propostas, pedidos, follow-ups e indicadores do dashboard.

## Pré-requisitos

| Ferramenta | Versão recomendada |
|---|---|
| Java JDK | 21 |
| Docker Desktop | Versão recente |
| Maven | Não é necessário instalar; use o Maven Wrapper |
| Node.js | 22 LTS ou mais recente, apenas para o frontend |

Antes de executar o backend, verifique o Java:

```powershell
java -version
```

O Maven Wrapper deve usar o JDK 21. Se o PowerShell encontrar o Java 26, configure o `JAVA_HOME` para o JDK 21.

```powershell
[Environment]::SetEnvironmentVariable(
  "JAVA_HOME",
  "C:\Program Files\Java\jdk-21.0.12",
  "User"
)
```

Feche e abra o terminal depois de alterar `JAVA_HOME`. Confirme:

```powershell
echo $env:JAVA_HOME
Test-Path "$env:JAVA_HOME\bin\java.exe"
```

## Subir o ambiente local

### 1. Banco de dados

Na raiz do repositório, onde está o arquivo `docker-compose.yml`:

```powershell
docker compose up -d
docker compose ps
```

O container `allmotors-db` deve aparecer como `running` ou `healthy`.

| Configuração | Valor |
|---|---|
| Banco | `allmotors_crm` |
| Usuário | `allmotors_user` |
| Senha | `allmotors_secret_2026` |
| Porta | `5432` |

### 2. Configurar o backend

Na pasta `crud-api-backend/allmotors-api`, copie o arquivo de exemplo:

Linux/macOS/Git Bash:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Para o perfil `dev`, o banco e o segredo JWT já possuem valores padrão que correspondem ao Docker. O mínimo necessário no `.env` é a configuração do administrador:

```dotenv
ADMIN_EMAIL=admin@allmotors.local
ADMIN_INITIAL_PASSWORD=troque-esta-senha
ADMIN_RESET=false
```

Se estiver usando o `.env.example` sem alterá-lo, remova ou corrija estas linhas:

```dotenv
DB_URL=jdbc:postgresql://localhost:5432/allmotors_crm
DB_USER=allmotors_user
DB_PASS=allmotors_secret_2026
JWT_SECRET=um-segredo-local-com-pelo-menos-32-caracteres
```

Para criar um vendedor de teste:

```dotenv
VENDEDOR_EMAIL=vendedor@allmotors.local
VENDEDOR_INITIAL_PASSWORD=troque-esta-senha
VENDEDOR_RESET=false
```

> Nunca envie o `.env` para o repositório. Ele já está incluído no `.gitignore`.

### 3. Executar o backend

Na pasta `crud-api-backend/allmotors-api`:

Linux/macOS/Git Bash:

```bash
./mvnw spring-boot:run
```

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

Uma inicialização bem-sucedida cria ou atualiza as tabelas pelo Flyway e mostra as mensagens do administrador inicial e do Spring Boot.

Verifique a API:

```text
http://localhost:8080/actuator/health
```

Resposta esperada:

```json
{"status":"UP"}
```

### 4. Executar o frontend

Em outro terminal, na pasta `website-frontend`:

```powershell
npm install
npm run dev
```

Abra `http://localhost:5173`. Se necessário, copie `.env.example` para `.env` no frontend e confira o endereço da API.

### 5. Login

Use o `ADMIN_EMAIL` e o `ADMIN_INITIAL_PASSWORD` configurados no `.env` do backend. Para redefinir a senha do administrador configurado, use `ADMIN_RESET=true` uma vez e volte a configuração para `false`.

## Resumo dos comandos

```powershell
# Terminal 1: raiz do repositório
docker compose up -d

# Terminal 2: crud-api-backend/allmotors-api
.\mvnw.cmd spring-boot:run

# Terminal 3: website-frontend
npm install
npm run dev
```

Para parar:

| Ação | Comando |
|---|---|
| Parar backend ou frontend | `Ctrl+C` no terminal correspondente |
| Parar o banco e manter os dados | `docker compose stop` |
| Iniciar o banco novamente | `docker compose start` |
| Remover containers e manter os dados | `docker compose down` |
| Apagar o banco inteiro | `docker compose down -v` |

## Tecnologias

- Java 21
- Spring Boot 4.2
- Spring Web MVC, Validation, Security e Actuator
- Spring Data JPA e Hibernate
- PostgreSQL 16
- Flyway
- JWT com jjwt 0.12.6
- Senhas com BCrypt
- JUnit 5 e Mockito

## Perfis de acesso

| Perfil | Descrição |
|---|---|
| `ADMIN` | Acesso administrativo e visão consolidada |
| `GERENTE` | Acesso de gerenciamento aos módulos operacionais |
| `CONSULTOR` | Acesso comercial limitado à própria carteira |
| `TECNICO` | Acesso técnico a test-rides, pedidos e pós-venda |
| `ADMINISTRATIVO` | Acesso operacional a pedidos e estoque |
| `MARKETING` | Acesso a marketing e indicadores |
| `PENDENTE` | Aguardando aprovação; sem acesso a rotas de negócio |

As permissões por módulo são persistidas em `perfil_permissao` e usam os níveis
`0` (sem acesso), `1` (ver), `2` (editar) e `3` (gerenciar), além da regra
`somente_proprios`. Usuários legados com perfil `FUNCIONARIO` ou `VENDEDOR` são
migrados para `CONSULTOR`.

`GET /api/v1/auth/me` retorna o perfil e suas permissões; esse endpoint também
fica disponível para usuários `PENDENTE`. `GET /api/v1/permissoes` e
`PUT /api/v1/permissoes/{perfil}` permitem ao ADMIN consultar e ajustar as
matrizes, exceto as matrizes imutáveis `ADMIN` e `PENDENTE`.

As regras operacionais da loja são consultadas e atualizadas somente pelo ADMIN
em `GET` e `PUT /api/v1/configuracao-loja`.

## Registro de atividades

A migration V10 cria o log append-only `atividade_vendedor`; V11/V12 permitem
apenas que o `ON DELETE SET NULL` ajuste a referência ao cliente. As operações de
leads, propostas, pedidos, test rides, follow-ups e encerramentos publicam
eventos Spring persistidos na mesma transação da operação. A tabela impede
alterações e exclusões; ao remover um cliente, a referência é anulada e o
histórico permanece.

Somente `ADMIN` e `GERENTE` podem consultar `GET /api/v1/atividades`. A listagem
é paginada e aceita `usuarioId`, `tipoEvento`, `dataInicio` e `dataFim`.
`GET /api/v1/usuarios?incluirInativos=true` retorna somente IDs e nomes para
filtros de auditoria, incluindo vendedores inativos; GERENTE só pode usar essa
consulta reduzida.

## Endpoints principais

Os endpoints abaixo exigem JWT, exceto login e health check.

| Método | Endpoint | Uso |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Login |
| `GET`, `POST` | `/api/v1/clientes` | Consultar ou criar clientes/leads |
| `PATCH` | `/api/v1/clientes/{id}/etapa?etapa=TEST_RIDE` | Alterar etapa do funil |
| `DELETE` | `/api/v1/clientes/{id}` | Excluir cliente |
| `GET`, `POST` | `/api/v1/catalogo` | Consultar ou cadastrar veículos |
| `PUT` | `/api/v1/catalogo/{id}` | Editar veículo |
| `GET`, `POST` | `/api/v1/test-rides` | Consultar ou agendar test rides |
| `GET`, `POST` | `/api/v1/propostas` | Consultar ou gerar propostas |
| `GET` | `/api/v1/pedidos` | Consultar pedidos |
| `POST` | `/api/v1/pedidos/fechar?propostaId=...&formaPagamento=PIX` | Fechar proposta e baixar estoque |
| `POST` | `/api/v1/pedidos/{pedidoId}/entrega` | Confirmar entrega |
| `GET`, `POST` | `/api/v1/followups` | Consultar ou criar follow-ups |
| `PATCH` | `/api/v1/followups/{followupId}/concluir` | Concluir follow-up |
| `GET` | `/api/v1/dashboard/resumo` | Consultar indicadores |
| `GET` | `/api/v1/usuarios` | Gerenciar usuários; exclusivo para `ADMIN` |
| `GET` | `/api/v1/atividades` | Consultar registro paginado; exclusivo para `ADMIN` e `GERENTE` |
| `GET` | `/actuator/health` | Health check |

Regras principais:

- O agendamento de test ride entra em conflito com outro test ride `AGENDADO` do mesmo veículo dentro da mesma janela de uma hora.
- A proposta utiliza cálculo de parcelas pela Tabela Price e avança o cliente para `PROPOSTA`.
- Um test ride avança o cliente para `TEST_RIDE`.
- O token JWT expira em duas horas no perfil `dev` e uma hora no perfil `prod`.

## Variáveis de ambiente

| Variável | Perfil `dev` | Descrição |
|---|---|---|
| `DB_URL` | Possui padrão | URL JDBC do PostgreSQL |
| `DB_USER` | Possui padrão | Usuário do banco |
| `DB_PASS` | Possui padrão | Senha do banco |
| `JWT_SECRET` | Possui padrão apenas em desenvolvimento | Segredo usado para assinar tokens |
| `ADMIN_EMAIL` | Opcional | E-mail do primeiro administrador |
| `ADMIN_INITIAL_PASSWORD` | Opcional | Senha inicial do administrador |
| `ADMIN_RESET` | Opcional | Redefine a senha configurada uma vez |
| `VENDEDOR_EMAIL` | Opcional | E-mail do vendedor inicial |
| `VENDEDOR_INITIAL_PASSWORD` | Opcional | Senha inicial do vendedor |
| `VENDEDOR_RESET` | Opcional | Redefine a senha configurada uma vez |
| `CORS_ALLOWED_ORIGINS` | Apenas necessário em `prod` | Origens separadas por vírgula |
| `SPRING_PROFILES_ACTIVE` | `dev` | Perfil ativo |

Em `prod`, `DB_URL`, `DB_USER`, `DB_PASS`, `JWT_SECRET` e `CORS_ALLOWED_ORIGINS` não possuem fallback e são obrigatórios.

## Estrutura

```text
crud-api-backend/allmotors-api/
├── src/main/java/br/projetos/allmotors_api/
│   ├── auth/
│   ├── catalogo/
│   ├── cliente/
│   ├── common/
│   ├── config/
│   ├── dashboard/
│   ├── followup/
│   ├── pedido/
│   ├── perfil/
│   ├── proposta/
│   ├── testride/
│   └── usuario/
├── src/main/resources/
│   ├── db/migration/
│   └── application*.properties
├── src/test/java/
├── Dockerfile
└── pom.xml
```

Os módulos seguem o padrão controller, service, repository, model e DTO.

## Testes

Na pasta `crud-api-backend/allmotors-api`:

Linux/macOS/Git Bash:

```bash
./mvnw test
```

Windows PowerShell:

```powershell
.\mvnw.cmd test
```

No frontend:

```powershell
npm run lint
npm run build
npm test
```

## Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Docker não é reconhecido | Docker Desktop fechado ou terminal antigo | Abra o Docker Desktop, aguarde o motor iniciar e reabra o terminal |
| `JAVA_HOME ... not defined correctly` | Variável ausente ou inválida | Configure o `JAVA_HOME` para a pasta raiz do JDK 21 |
| `release version 21 not supported` | Maven usando outro JDK | Aponte o `JAVA_HOME` para o JDK 21 |
| Falha de autenticação no PostgreSQL | Senha ou usuário incorreto no `.env` | Use `DB_PASS=allmotors_secret_2026` ou recrie o volume |
| `Connection refused` | Banco parado | Execute `docker compose up -d` |
| Porta 5432 em uso | Outro PostgreSQL na mesma porta | Pare o outro serviço ou altere a porta no Compose |
| Porta 8080 em uso | Outra instância da API aberta | Feche o outro processo |
| Login retorna 401 | Credenciais diferentes das do `.env` | Confira o administrador ou habilite `ADMIN_RESET=true` uma vez |
| Login retorna 429 | Limite de tentativas excedido | Aguarde ou reinicie a API |
| Erro de CORS | Origem diferente de `http://localhost:5173` | Use esse endereço no frontend |
| Arquivo em uso no Windows | Projeto dentro do OneDrive | Quando possível, mova o projeto para `C:\projetos` |

## Deploy em container

Na raiz do repositório:

1. Copie `.env.prod.example` para `.env`.
2. Defina banco, JWT, administrador e CORS com valores próprios.
3. Inicie os serviços:

```powershell
docker compose -f docker-compose.prod.yml up -d --build
```

O PostgreSQL permanece na rede interna do Compose. O Caddy publica as portas 80 e 443 e encaminha o domínio configurado para o backend. Somente `/actuator/health` fica público; os demais endpoints exigem JWT.

Depois do primeiro acesso em produção, remova `ADMIN_INITIAL_PASSWORD` do `.env` do servidor e troque a senha do administrador pelo sistema.

## Funcionalidades ainda não implementadas

- Recuperação de senha por e-mail
- Tarefas agendadas
- Geração de propostas em PDF
- Exportação de relatórios em CSV
- Testes de integração com Testcontainers
- Módulos de assistência técnica, pós-venda e relatórios

## Status

Em desenvolvimento.
