# Architecture

## Overview

A deliberately simple todo list application designed to demonstrate production-grade SRE practices.

```
┌─────────────┐     ┌──────────────┐     ┌────────────┐
│   Browser   │────▶│   Frontend   │────▶│  Todo API  │
│             │     │   (nginx)    │     │  (NestJS)  │
└─────────────┘     └──────────────┘     └─────┬──────┘
                                               │
                    ┌──────────────┐           │
                    │  Prometheus  │◀──────────┤ /metrics
                    └──────────────┘           │
                                               ▼
                                         ┌────────────┐
                                         │ PostgreSQL │
                                         └────────────┘
```

## Components

### API (`api/`)

NestJS + TypeScript service with:

- **Liveness** (`/health`) — process is running
- **Readiness** (`/ready`) — can serve traffic (DB reachable)
- **Metrics** (`/metrics`) — Prometheus exposition format via `@willsoto/nestjs-prometheus`
- **Structured logging** — JSON logs via `nestjs-pino` with request correlation
- **Validation** — DTOs with `class-validator`
- **Graceful shutdown** — NestJS shutdown hooks on SIGTERM

### Frontend (`frontend/`)

Static HTML/CSS/JS served by nginx. Proxies API requests to the backend.

### Infrastructure

| Layer | Tool | Purpose |
|-------|------|---------|
| Containers | Docker | Reproducible builds |
| Orchestration | Kubernetes | Production deployment |
| IaC | Terraform | AWS ECR, CloudWatch |
| CI/CD | GitHub Actions | Lint, test, scan, build, integration |
| Monitoring | Prometheus | Metrics collection |

## Deployment Paths

### Local Development

```bash
docker compose up --build
# Frontend: http://localhost:8080
# API:      http://localhost:3000
# Prometheus: http://localhost:9090
```

### Kubernetes

```bash
kubectl apply -f k8s/secrets.example.yaml  # customize first
kubectl apply -f k8s/deployment.yaml
```

### Terraform (AWS)

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

## CI Pipeline Stages

1. **Lint** — ESLint on API source
2. **Test** — Jest unit/integration tests with Postgres service
3. **Security** — npm audit + Trivy filesystem scan
4. **Build** — Docker images with layer caching
5. **Integration** — Full docker-compose smoke tests

## Key SRE Patterns Demonstrated

- Separation of liveness vs readiness probes
- RED metrics (Rate, Errors, Duration) via Prometheus
- Structured, machine-parseable logging
- Graceful shutdown with connection draining
- Resource requests/limits in Kubernetes
- Rolling deployments with zero downtime
- Security scanning in CI pipeline
- SLO definitions with error budgets
- Incident runbooks
- Infrastructure as Code
