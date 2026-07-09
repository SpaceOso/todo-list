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
├── frontend/             # Static UI (nginx)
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

```bash
# Start only the database
docker compose up db -d

# API
cd api
npm install
DATABASE_URL=postgresql://todo:todo@localhost:5432/todo npm run dev
# API runs at http://localhost:3000 with hot reload

# Frontend (any static server, or use docker compose)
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

```bash
# Customize secrets first
cp k8s/secrets.example.yaml k8s/secrets.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/deployment.yaml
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
