# JUTHY_2 — Arquitetura de Referência

> Rastreador multiusuário de calorias, macronutrientes e hidratação com IA estruturada, projetado do zero para operar em hardware ARM 32-bit restrito (**TV Box `rk322x-box` · Armbian Debian 13 Trixie · `armv7l` · 1 GB RAM**).

---

## 1. Visão Geral e Restrições de Hardware

O `JUTHY_2` substitui integralmente o protótipo legado (`JUTHY_bot` em Flask + Twilio/WhatsApp + EC2 + dicionário em memória + parsing por regex) por uma aplicação web moderna (**FastAPI + SQLite WAL + PWA**), auto-hospedada em container único na TV Box local.

### Premissas Inegociáveis
- **Hardware Alvo:** Rockchip `rk322x-box`, arquitetura `armv7l` (32-bit), Armbian Debian 13 (Trixie), ~970 MB de RAM total.
- **Zero AWS / Zero Twilio / Zero WhatsApp:** Sem custos fixos de nuvem ou dependência de webhooks de mensageria.
- **Single-Container & Zero Proxy Extra:** Terminação TLS/HTTPS feita diretamente no host pelo **`tailscale serve`** (`tailscaled` já residente na TV Box) apontando para `127.0.0.1:8000`, e entrega dos arquivos estáticos do PWA feita pelo próprio **FastAPI (`StaticFiles`)**. Container Caddy fica apenas como alternativa opcional documentada caso se deseje exposição pública fora da tailnet.

---

## 2. Topologia em Produção

```mermaid
flowchart LR
    PWA["PWA Mobile / Desktop"] -->|HTTPS MagicDNS .ts.net| TS
    subgraph TVBox["TV Box · Debian 13 (armv7l) · 970 MB RAM"]
        TS["tailscale serve (TLS Let's Encrypt, 0 container extra)"] -->|http://127.0.0.1:8000| API["Container único: FastAPI + Uvicorn (1 worker) + StaticFiles (PWA)"]
        API --> DB[("SQLite WAL · ./data/juthy.db")]
        Cron["Backup diário (sqlite3 .backup + gzip + rotação)"] --> DB
    end
    API -->|HTTPS · Structured Output| Claude["Anthropic API (Claude Haiku)"]
    Build["CI Buildx / Buildx Local / Build Nativo c/ Swap"] -->|imagem linux/arm/v7| TVBox
```

### Orçamento de Memória (1 GB RAM)

| Camada | Uso Estimado | Limite / Controle |
|---|---|---|
| Kernel Armbian + `systemd` + `tailscaled` + `dockerd` | ~180–210 MB | Já residente (~10% sem containers + daemon Docker) |
| Container `juthy-api` (Python 3.13 + FastAPI + Uvicorn 1 worker + SQLite + StaticFiles) | ~65–90 MB | `mem_limit: 192m`, `MALLOC_ARENA_MAX=2` |
| **Total Estimado em Operação** | **~245–300 MB** | **~670+ MB de margem livre** |

---

## 3. Stack Tecnológica e Compatibilidade `armv7l`

| Componente | Escolha | Justificativa para `armv7l` / 1 GB RAM |
|---|---|---|
| **Linguagem & Base** | Python 3.13 (`python:3.13-slim-trixie`) | Alinhado ao Debian 13 da TV Box; imagem multi-stage enxuta e non-root |
| **Servidor ASGI** | `uvicorn` **puro** (1 worker, sem Gunicorn) | `uvicorn[standard]` puxa `uvloop`, que **não possui wheel pré-compilado para `armv7l`** |
| **Framework Web** | `fastapi` + `StaticFiles` | Validação rápida, OpenAPI nativo e entrega direta do PWA estático |
| **Validação & Config** | `pydantic` v2 + `pydantic-settings` | `pydantic-core` possui wheel binário oficial `manylinux_armv7l` |
| **Banco & Migrations** | SQLite 3 (`WAL`) + SQLAlchemy 2.0 + Alembic | Zero processo SGBD separado; `render_as_batch=True` para evolução de schema no SQLite |
| **Segurança** | `bcrypt` direto + `PyJWT` (Cookie `HttpOnly`) | `bcrypt` possui wheel nativo `manylinux_2_31_armv7l`; evita `passlib` descontinuado |
| **IA Nutricional** | SDK `anthropic` (Claude Haiku Tool Use) | Saída JSON estruturada validada por Pydantic (elimina regex frágil) |
| **Tooling Dev/CI** | `uv` + `ruff` + `pytest` | Lockfile determinístico (`uv.lock`), lint/formatação instantâneos |

---

## 4. Organização em Camadas (`app/`)

```text
JUTHY_2/
├── ARCHITECTURE.md
├── README.md
├── app/
│   ├── api/            # Routers REST (/api/*) e dependencies (get_current_user, require_admin)
│   ├── services/       # Casos de uso, cálculo de aderência/streak, porta e adapters de IA
│   ├── repositories/   # Consultas SQLAlchemy 2.0 e agregações SQL (SUM/COALESCE)
│   ├── models/         # Entidades ORM (User, Goal, Meal, MealItem, WaterLog, Group, Cache)
│   ├── schemas/        # Contratos Pydantic v2 de entrada/saída
│   ├── core/           # Settings, engine SQLite WAL, JWT/bcrypt, datas/timezone, error handlers
│   └── static/         # Assets do PWA (HTML/CSS/JS Vanilla, manifest.webmanifest, sw.js)
├── tests/              # Testes unitários, integração e suíte E2E (pytest + TestClient)
├── scripts/            # Deploy (com fallback local/nativo) e backup online do SQLite
├── docs/adr/           # Architecture Decision Records
└── data/               # Volume local do SQLite (ignorado no Git)
```

---

## 5. Modelo de Domínio (Multiusuário + Hidratação)

1. **`User`**: Credenciais (`password_hash` bcrypt), perfil (`display_name`, `timezone` IANA com default `America/Fortaleza`) e papel (`ADMIN` | `USER`). Primeiro admin criado via CLI (`python -m app.cli create-admin`); novos cadastros governados por `REGISTRATION_MODE=closed|invite|open`.
2. **`Goal` (Metas Versionadas)**: `kcal_target`, `protein_g`, `carbs_g`, `fat_g` e **`water_ml`** (meta diária de água em ml) com `effective_date`. Alterar a meta hoje preserva intacto o cálculo histórico de dias anteriores.
3. **`Meal` & `MealItem`**: Texto original enviado, carimbo UTC (`logged_at`) e itens decompostos pela IA (com flag `is_manual_override` para ajustes manuais via `PATCH`). Sem comando destrutivo `reset`: o dia vira automaticamente pelo timezone do usuário e erros pontuais são corrigidos ou removidos via `DELETE`.
4. **`WaterLog`**: Lançamentos rápidos de ingestão de água (`amount_ml`, `logged_at`), agregados junto aos macros em `GET /api/summary/daily`, `GET /api/history` e no placar.
5. **`Group` & `GroupMember`**: Grupos fechados com `invite_code` único e rotacionável. O placar (`GET /api/groups/{id}/scoreboard`) ranqueia membros por **score de aderência percentual às metas próprias** (macros + água) e **streak** de dias consecutivos.
6. **`NutritionCache` & Uso Diário de IA**: Cache persistido no próprio SQLite indexado pelo `SHA-256` do texto normalizado (0 custo de RAM com Redis, `< 2 ms` em cache hit, 0 tokens gastos) + limite diário `DAILY_AI_QUOTA` por usuário em cache misses.

---

## 6. Estratégia de Build `armv7l`, Deploy e Backup

- **Três caminhos suportados de build `linux/arm/v7` (sem travar em gargalo de CI):**
  1. **CI / GHCR:** `docker buildx` publicando `ghcr.io/juliolacerd/juthy_2` em releases/dispatch.
  2. **Workstation Local (`buildx`):** build cruzado rápido na máquina de desenvolvimento e push/transferência para a TV Box.
  3. **Fallback Nativo na TV Box:** `docker compose -f docker-compose.prod.yml up -d --build` direto no hardware `armv7l` (com swap/zram verificado pelo script de deploy), 100% imune a bugs do QEMU.
- **Backup Online Seguro para WAL:** Rotina diária usando a API nativa `.backup()` do SQLite + `PRAGMA integrity_check` + compressão `.gz` e retenção rotativa (nunca cópia bruta `cp` em arquivo WAL ativo).

---

## 7. Governança de Engenharia (Padrão `payment-engine`)

- **Branches:** `tipo/<numero-issue>-descricao-curta` a partir da `main` (ex.: `docs/01-git-governance`, `feat/05-user-goal-models`).
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`).
- **Pull Requests:** Sempre vinculados à issue (`Closes #N` ou `Refs #N`), com template obrigatório e pipeline de CI (`ruff` + `pytest`) verde antes do merge.
