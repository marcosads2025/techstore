# TechStore — E-commerce Full Stack

![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?logo=springboot&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![CI](https://img.shields.io/badge/GitHub%20Actions-CI-2088FF?logo=githubactions&logoColor=white)

Loja virtual completa de tecnologia: catálogo com busca e filtros, carrinho,
checkout com cupom de desconto e frete, pagamento simulado, área do cliente e
painel administrativo com indicadores. Back-end em **Java 17 + Spring Boot 3**
e front-end em **Angular** (standalone components + signals), com autenticação
**JWT**, banco **PostgreSQL** (ou H2 para rodar sem Docker), migrations com
**Flyway**, documentação **Swagger/OpenAPI**, testes automatizados e
**Docker Compose** para subir tudo com um comando.

> Projeto de portfólio de **José Marcos da Silva** —
> [github.com/marcosads2025](https://github.com/marcosads2025) ·
> [linkedin.com/in/marcosdevjr](https://www.linkedin.com/in/marcosdevjr)

---

## Funcionalidades

### Loja (cliente)
- Catálogo paginado com **busca por nome**, **filtro por categoria** e ordenação por nome/preço
- Página de detalhe do produto com quantidade, estoque e parcelamento
- **Carrinho** persistido no navegador (signals + localStorage)
- **Checkout** com endereço de entrega, forma de pagamento (Pix, cartão, boleto — simulado),
  **cupom de desconto** (`BEMVINDO10` = 10%, `TECH15` = 15%) e **frete grátis** a partir de R$ 299
- Registro e login com **JWT**; área **Meus pedidos** com confirmação de pagamento e cancelamento
  (cancelar devolve os itens ao estoque)

### Administração (perfil ADMIN)
- **Dashboard** com produtos ativos, pedidos, aguardando pagamento, faturamento e clientes
- Gestão de pedidos com troca de status (pago → enviado → entregue → cancelado)
- CRUD de produtos (exclusão lógica) e cadastro de categorias

### API
- Arquitetura em camadas: `controller → service → repository → domain`, DTOs com Bean Validation
- Erros padronizados no formato **ProblemDetail (RFC 7807)**, com lista de erros de validação
- Spring Security stateless + JWT (perfis `USER` e `ADMIN`), senhas com BCrypt
- Flyway para versionar o schema; seed automático de demonstração na primeira execução
- Swagger UI com botão **Authorize** para testar os endpoints autenticados
- Testes unitários (JUnit 5 + Mockito) e de integração (MockMvc) cobrindo o fluxo da loja,
  regras de estoque/cupom/frete e segurança (401/403)

## Stack

| Camada | Tecnologias |
| --- | --- |
| Back-end | Java 17, Spring Boot 3.3 (Web, Data JPA, Security, Validation, Actuator), Hibernate, Flyway, JJWT, springdoc-openapi, Lombok |
| Front-end | Angular 22 (standalone components, signals, lazy loading), TypeScript, RxJS |
| Banco de dados | PostgreSQL 16 (Docker/produção) · H2 em memória (desenvolvimento/testes) |
| Testes | JUnit 5, Mockito, AssertJ, MockMvc, JaCoCo |
| Infra | Docker, Docker Compose, nginx (proxy reverso), GitHub Actions (CI) |

## Arquitetura

```mermaid
flowchart LR
    subgraph Cliente
        A[Angular SPA<br/>localhost:4200]
    end
    subgraph Servidor
        N[nginx<br/>arquivos estáticos + proxy /api]
        B[Spring Boot API<br/>localhost:8080]
        S[Spring Security + JWT]
        B --- S
    end
    DB[(PostgreSQL 16)]
    A --> N --> B --> DB
```

No back-end, cada requisição passa por: **filtro JWT → controller** (valida o DTO) →
**service** (regras de negócio, transação) → **repository** (Spring Data JPA) → banco.
Os erros são tratados de forma centralizada e devolvidos como ProblemDetail.

## Como rodar

### Opção 1 — Docker (recomendado, sobe tudo)

Pré-requisito: Docker com Compose.

```bash
docker compose up --build
```

- Loja: **http://localhost:4200**
- API e Swagger: **http://localhost:8080/swagger-ui.html**

Para parar: `docker compose down` (adicione `-v` para apagar também os dados do banco).

### Opção 2 — Sem Docker (desenvolvimento)

Pré-requisitos: **Java 17+** e **Node 22+**. O back-end usa H2 em memória por
padrão (perfil `dev`), então não precisa instalar banco.

Terminal 1 — back-end:

```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

Terminal 2 — front-end:

```bash
cd frontend
npm install
npm start
```

Abra **http://localhost:4200**. O Angular redireciona `/api` para o back-end
na porta 8080 (ver `frontend/proxy.conf.json`).

> Para usar PostgreSQL sem Docker: crie um banco `techstore` e rode o back-end
> com `SPRING_PROFILES_ACTIVE=prod DB_URL=jdbc:postgresql://localhost:5432/techstore
> DB_USERNAME=... DB_PASSWORD=... ./mvnw spring-boot:run`.

## Contas de demonstração

Criadas automaticamente na primeira execução (banco vazio), junto com
4 categorias, 12 produtos e os cupons `BEMVINDO10` e `TECH15`:

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Cliente | `cliente@techstore.com` | `cliente123` |
| Administrador | `admin@techstore.com` | `admin123` |

## Principais endpoints

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| POST | `/api/auth/registro` | público | Cria conta e devolve o token JWT |
| POST | `/api/auth/login` | público | Login, devolve o token JWT |
| GET | `/api/auth/me` | logado | Dados do usuário autenticado |
| GET | `/api/produtos?nome=&categoriaId=&page=&sort=` | público | Catálogo com busca, filtro e paginação |
| GET | `/api/produtos/{id}` | público | Detalhe do produto |
| GET | `/api/categorias` | público | Lista de categorias |
| GET | `/api/cupons/{codigo}` | logado | Valida um cupom |
| POST | `/api/pedidos` | logado | Fecha pedido (baixa estoque, aplica cupom/frete) |
| GET | `/api/pedidos` | logado | Meus pedidos |
| POST | `/api/pedidos/{id}/pagar` | logado | Confirma pagamento (simulado) |
| POST | `/api/pedidos/{id}/cancelar` | logado | Cancela e devolve o estoque |
| GET | `/api/admin/dashboard` | ADMIN | Indicadores da loja |
| GET | `/api/admin/pedidos` | ADMIN | Todos os pedidos |
| PATCH | `/api/admin/pedidos/{id}/status` | ADMIN | Atualiza o status do pedido |
| POST/PUT/DELETE | `/api/admin/produtos[/{id}]` | ADMIN | Cria, edita e desativa produtos |
| POST | `/api/admin/categorias` | ADMIN | Cria categoria |

Documentação completa e interativa em `/swagger-ui.html`.

## Testes

```bash
cd backend
./mvnw test
```

- `PedidoServiceTest` — regras de checkout: frete, cupom, estoque insuficiente, cupom inválido (Mockito)
- `FluxoLojaIntegrationTest` — fluxo completo com MockMvc e H2: catálogo público, busca,
  login → pedido com cupom → pagamento, segurança 401/403, dashboard do admin e validações

O relatório de cobertura (JaCoCo) é gerado em `backend/target/site/jacoco/index.html`.
O CI no GitHub Actions roda os testes do back-end e o build do front-end a cada push/PR.

## Estrutura do projeto

```
techstore-ecommerce/
├── docker-compose.yml          # PostgreSQL + back-end + front-end
├── .github/workflows/ci.yml    # CI: testes (back) + build (front)
├── backend/                    # Spring Boot 3 / Java 17
│   ├── pom.xml · mvnw          # Maven Wrapper (não precisa instalar Maven)
│   ├── Dockerfile
│   └── src/main/java/com/marcos/techstore/
│       ├── config/             # Security, OpenAPI, seed de demonstração
│       ├── controller/         # Auth, Catálogo, Pedidos, Admin
│       ├── service/            # Regras de negócio
│       ├── repository/         # Spring Data JPA
│       ├── domain/             # Entidades e enums
│       ├── dto/                # Requests/responses validados
│       ├── security/           # JWT (emissão, validação, filtro)
│       └── exception/          # ProblemDetail centralizado
│       └── resources/          # application.yml (dev=H2, prod=PostgreSQL)
│           └── db/migration/   # Migrations Flyway
└── frontend/                   # Angular (standalone + signals)
    ├── Dockerfile · nginx.conf # Build + nginx com proxy /api
    └── src/app/
        ├── core/               # models, services, interceptor JWT, guards
        ├── features/           # catalogo, auth, carrinho/checkout, pedidos, admin
        └── shared/             # formatação (moeda, status, erros)
```

## Decisões técnicas

- **Snapshot no item do pedido**: nome e preço são copiados no momento da compra,
  para o histórico não mudar quando o produto for editado.
- **Exclusão lógica de produto**: desativar tira do catálogo sem quebrar pedidos antigos.
- **Estoque transacional**: a baixa acontece na mesma transação da criação do pedido;
  cancelar devolve os itens.
- **Dois perfis de banco**: `dev` com H2 (roda em qualquer máquina, sem instalar nada)
  e `prod` com PostgreSQL via variáveis de ambiente; o mesmo schema Flyway serve aos dois.
- **Front sem biblioteca de UI**: CSS próprio, leve e responsivo; estado com signals.

## Roadmap

- [ ] Upload de imagem do produto (hoje o campo `imagemUrl` já existe na API)
- [ ] Pagamento real via gateway (Pix/cartão) no lugar do simulado
- [ ] E-mail de confirmação de pedido
- [ ] Avaliações de produtos e produtos relacionados
- [ ] Testes E2E do front-end (Cypress/Playwright)

## Autor

**José Marcos da Silva** — Desenvolvedor Java Júnior · João Pessoa/PB

- GitHub: [github.com/marcosads2025](https://github.com/marcosads2025)
- LinkedIn: [linkedin.com/in/marcosdevjr](https://www.linkedin.com/in/marcosdevjr)
