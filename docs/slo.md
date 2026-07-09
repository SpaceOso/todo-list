# SLO Definitions

This document defines Service Level Objectives for the Todo List application.

## Service Overview

| Component | Description |
|-----------|-------------|
| todo-api  | REST API for todo CRUD operations |
| todo-frontend | Static UI served via nginx |

## SLIs (Service Level Indicators)

| SLI | Measurement | Source |
|-----|-------------|--------|
| Availability | % of successful requests (non-5xx) | Prometheus `http_request_duration_seconds_count` |
| Latency (p99) | 99th percentile request duration | Prometheus histogram |
| Error rate | % of 5xx responses | Prometheus metrics |
| DB health | Readiness probe success rate | `/ready` endpoint |

## SLO Targets

| SLO | Target | Window | Error Budget |
|-----|--------|--------|--------------|
| API Availability | 99.9% | 30 days | 43.2 min downtime |
| API Latency (p99) | < 500ms | 30 days | 0.1% of requests may exceed |
| Readiness success | 99.95% | 30 days | 21.6 min unready |

## Alerting Thresholds

| Alert | Condition | Severity | Runbook |
|-------|-----------|----------|---------|
| HighErrorRate | 5xx rate > 1% for 5m | critical | [incident-response.md](./runbook.md#high-error-rate) |
| HighLatency | p99 > 500ms for 10m | warning | [incident-response.md](./runbook.md#high-latency) |
| DatabaseUnhealthy | `/ready` failing for 2m | critical | [incident-response.md](./runbook.md#database-down) |
| PodCrashLooping | restart count > 3 in 10m | critical | [incident-response.md](./runbook.md#pod-crash-loop) |

## PromQL Examples

```promql
# Availability (last 5m)
1 - (
  sum(rate(http_request_duration_seconds_count{status_code=~"5.."}[5m]))
  / sum(rate(http_request_duration_seconds_count[5m]))
)

# p99 latency
histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))

# DB health
db_health_status
```
