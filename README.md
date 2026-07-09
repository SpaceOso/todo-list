# Todo List — SRE/DevOps Portfolio Project

A simple todo list application built to showcase **Site Reliability Engineering** and **DevOps** practices. The app itself is intentionally minimal; the emphasis is on production readiness, observability, CI/CD, and operational excellence.

## What This Demonstrates

| Category | Practices |
|----------|-----------|
| **Observability** | Structured JSON logging, Prometheus metrics, health/readiness probes |
| **Reliability** | Graceful shutdown, SLO definitions, incident runbooks |
| **CI/CD** | Lint → Test → Security scan → Build → Integration smoke tests |
| **Infrastructure** | Docker, Kubernetes manifests, Terraform (AWS) |
| **Security** | Non-root containers, dependency auditing, Trivy scanning |

## Quick Start

**Prerequisites:** Docker and Docker Compose

### Development (hot reload)

```bash
docker compose -f docker-compose.dev.yml up --build
```

| Service | URL |
|---------|-----|
| App (Vite HMR) | http://localhost:5173 |
| API (NestJS watch) | http://localhost:3000 |

Edit files in `frontend/src` or `api/src` — changes reload automatically.

### Production-like stack

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| App | http://localhost:8080 |
| API | http://localhost:3000 |
| Health | http://localhost:3000/health |
| Readiness | http://localhost:3000/ready |
| Metrics | http://localhost:3000/metrics |
| Prometheus | http://localhost:9090 |

## Project Structure

```
├── api/                  # NestJS + TypeScript REST API
├── frontend/             # React + Vite + TypeScript UI
├── k8s/                  # Kubernetes manifests
├── terraform/            # AWS infrastructure (ECR, CloudWatch)
├── monitoring/           # Prometheus config
├── docs/                 # Architecture, SLOs, runbooks
└── .github/workflows/    # CI pipeline
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness probe |
| GET | `/ready` | Readiness probe (checks DB) |
| GET | `/metrics` | Prometheus metrics |
| GET | `/api/todos` | List all todos |
| POST | `/api/todos` | Create a todo |
| PATCH | `/api/todos/:id` | Update a todo |
| DELETE | `/api/todos/:id` | Delete a todo |

## Local Development

### All-in-Docker with hot reload (recommended)

```bash
docker compose -f docker-compose.dev.yml up --build
# UI:  http://localhost:5173  (Vite HMR)
# API: http://localhost:3000  (NestJS --watch)
```

### Hybrid (DB in Docker, code on host)

```bash
# Start only the database
docker compose up db -d

# API
cd api
npm install
DATABASE_URL=postgresql://todo:todo@localhost:5432/todo npm run dev
# API runs at http://localhost:3000 with hot reload

# Frontend (Vite dev server with API proxy)
cd frontend
npm install
npm run dev
# UI at http://localhost:5173
```

## Running Tests

```bash
cd api
npm install
npm run lint
npm test
```

Tests require a running Postgres instance. The CI pipeline spins one up automatically; locally, start `docker compose up db -d` first.

## CI Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push and PR:

1. **Lint** — ESLint
2. **Test** — Jest with coverage thresholds (70%)
3. **Security** — `npm audit` + Trivy filesystem scan
4. **Build** — Docker images with GitHub Actions cache
5. **Integration** — Full stack smoke tests via docker compose

## Documentation

- [Architecture](docs/architecture.md) — System design and deployment paths
- [SLO Definitions](docs/slo.md) — SLIs, SLO targets, alerting thresholds
- [Runbook](docs/runbook.md) — Incident response procedures

## Kubernetes Deployment

Deploys **PostgreSQL, API, and frontend** together in the `todo-list` namespace.

**Prerequisites:** Docker, `kubectl`, and a local cluster (Docker Desktop Kubernetes, minikube, or kind).

```bash
# One command — builds images and applies all manifests
./scripts/k8s-deploy.sh docker-desktop   # or: minikube | kind

# Windows PowerShell
.\scripts\k8s-deploy.ps1 -Cluster docker-desktop
```

Or manually:

```bash
docker build -t todo-api:latest ./api
docker build -t todo-frontend:latest ./frontend
kubectl apply -k k8s/
kubectl wait --for=condition=ready pod -l app.kubernetes.io/part-of=todo-list -n todo-list --timeout=180s
```

| Resource | What it does |
|----------|--------------|
| `postgres` StatefulSet | Database with persistent volume |
| `todo-api` Deployment | NestJS backend (waits for DB via init container) |
| `todo-frontend` Deployment | nginx UI (waits for API, proxies `/api`) |
| `todo-frontend` NodePort | App at **http://localhost:30080** |
| Ingress | Optional — **http://todo.local** (needs nginx ingress controller) |

Tear down:

```bash
kubectl delete -k k8s/
```

## Terraform (AWS)

```bash
cd terraform
terraform init
terraform plan
```

Creates ECR repositories with image scanning and CloudWatch log groups.

## License

MIT
