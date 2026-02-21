# Sena - Gerador Inteligente de Mega-Sena

Aplicação web full-stack para geração, análise e gerenciamento de apostas da **Mega-Sena**. Utiliza dados históricos oficiais da Caixa para sugerir dezenas com base em frequência de sorteios.

## Funcionalidades

- **Gerador aleatório** — Gera combinações de 6 a 15 dezenas aleatoriamente
- **Sugestões inteligentes** — Sugere números "quentes" (mais sorteados) ou "frios" (mais atrasados) com base no histórico oficial
- **Ranking de frequência** — Exibe a frequência de cada dezena em todos os sorteios importados
- **Resultados recentes** — Busca os últimos resultados diretamente da API oficial da Caixa
- **Gerenciamento de apostas** — Salva e exclui combinações no banco de dados
- **Importação histórica** — Script para importar até ~2.700 concursos da Caixa

## Tecnologias

| Camada | Tecnologias |
|--------|-------------|
| Frontend | React 18, Vite, Axios |
| Backend | Node.js, Express 4 |
| Banco de dados | PostgreSQL 16 |
| DevOps | Docker, Docker Compose |

## Estrutura do Projeto

```
sena/
├── backend/
│   ├── src/
│   │   ├── app.js                  # Configuração do Express
│   │   ├── db/pool.js              # Pool de conexão com o PostgreSQL
│   │   └── routes/
│   │       ├── combinations.js     # CRUD de combinações salvas
│   │       ├── lottery.js          # Resultados oficiais (API Caixa)
│   │       └── suggestions.js      # Geração de sugestões ponderadas
│   ├── scripts/
│   │   └── importar-resultados.js  # Importação do histórico de concursos
│   ├── server.js
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx                 # Componente principal
│   │   ├── components/             # Componentes React
│   │   └── services/api.js         # Cliente HTTP (Axios)
│   └── Dockerfile
├── db/
│   └── init.sql                    # Schema do banco de dados
└── docker-compose.yml
```

## Pré-requisitos

- [Docker](https://www.docker.com/) e Docker Compose instalados
- **Ou**, alternativamente: Node.js 20+ e PostgreSQL 16+ instalados localmente

## Instalação e Execução

### Com Docker (recomendado)

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/sena.git
cd sena

# Configure as variáveis de ambiente do backend
cp backend/.env.example backend/.env
# Edite backend/.env com suas configurações (opcional — os valores padrão funcionam com Docker)

# Suba os containers
docker compose up --build
```

A aplicação estará disponível em:
- **Frontend:** http://localhost:5173
- **Backend (API):** http://localhost:3001

### Sem Docker (desenvolvimento local)

```bash
# Instale as dependências de todos os pacotes
npm run install:all

# Configure as variáveis de ambiente
cp backend/.env.example backend/.env
# Edite backend/.env com os dados do seu PostgreSQL local

# Inicie backend e frontend simultaneamente
npm run dev
```

## Variáveis de Ambiente

Crie o arquivo `backend/.env` com base em `backend/.env.example`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha_aqui
DB_NAME=sena
PORT=3001
```

> Ao usar Docker Compose, o `DB_HOST` deve ser `db` (nome do serviço).

## Importação do Histórico de Concursos

Para habilitar as sugestões inteligentes, importe os resultados históricos da Mega-Sena:

```bash
# Com Docker (após subir os containers)
docker compose exec backend node scripts/importar-resultados.js

# Localmente
node backend/scripts/importar-resultados.js
```

Por padrão, importa os últimos **500 concursos**. Para importar mais:

```bash
node backend/scripts/importar-resultados.js 2700
```

## API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/combinations` | Lista combinações salvas |
| `POST` | `/api/combinations` | Salva nova combinação (6–15 dezenas, 1–60) |
| `DELETE` | `/api/combinations/:id` | Remove uma combinação |
| `GET` | `/api/suggestions?mode=hot\|cold&count=6` | Gera sugestão ponderada por frequência |
| `GET` | `/api/suggestions/frequency` | Retorna ranking de frequência das 60 dezenas |
| `GET` | `/api/lottery/recent?limit=5` | Últimos concursos (API Caixa, cache de 5 min) |

### Modos de sugestão

- **`hot`** — Dezenas mais sorteadas têm maior peso (quentes)
- **`cold`** — Dezenas menos sorteadas têm maior peso (atrasadas)

## Banco de Dados

```sql
-- Combinações salvas pelo usuário
CREATE TABLE combinations (
  id         SERIAL PRIMARY KEY,
  numbers    INTEGER[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Histórico oficial de sorteios
CREATE TABLE results (
  id       SERIAL PRIMARY KEY,
  concurso INTEGER UNIQUE,
  numbers  INTEGER[],
  drawn_at DATE
);
```

## Licença

Este projeto é de uso pessoal e educacional. Os dados de sorteios são obtidos da API pública da Caixa Econômica Federal.
