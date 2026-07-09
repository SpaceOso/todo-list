# Incident Response Runbook

## High Error Rate

**Symptoms:** Elevated 5xx responses, users cannot create or list todos.

**Investigation:**
1. Check `/health` and `/ready` endpoints
2. Review structured logs: `kubectl logs -l app=todo-api --tail=100`
3. Check Prometheus metrics for error spikes
4. Verify database connectivity

**Remediation:**
- If DB is down: restart postgres, check connection pool settings
- If app errors: check recent deployments, consider rollback
- Scale replicas if resource-constrained

## High Latency

**Symptoms:** p99 latency exceeds 500ms SLO.

**Investigation:**
1. Check `http_request_duration_seconds` histogram in Prometheus
2. Review DB query latency via `/ready` response `latencyMs`
3. Check CPU/memory usage on pods

**Remediation:**
- Increase DB connection pool if saturated
- Scale API replicas horizontally
- Add database indexes if query patterns changed

## Database Down

**Symptoms:** `/ready` returns 503, `db_health_status` gauge is 0.

**Investigation:**
1. `docker compose ps` or `kubectl get pods` for postgres
2. Check postgres logs
3. Verify `DATABASE_URL` secret/config

**Remediation:**
- Restart database pod/container
- Restore from backup if data corruption suspected
- Fail over to replica (production)

## Pod Crash Loop

**Symptoms:** Kubernetes pods restarting repeatedly.

**Investigation:**
1. `kubectl describe pod <name>` for events
2. `kubectl logs <pod> --previous` for crash reason
3. Check resource limits vs actual usage

**Remediation:**
- Fix configuration errors (bad env vars, missing secrets)
- Increase memory limits if OOMKilled
- Roll back to last known good image tag

## Rollback Procedure

```bash
# Kubernetes
kubectl rollout undo deployment/todo-api
kubectl rollout status deployment/todo-api

# Docker Compose
docker compose pull
docker compose up -d
```

## On-Call Escalation

1. **L1:** On-call engineer — triage and initial remediation (15 min)
2. **L2:** Platform/SRE lead — architecture decisions (30 min)
3. **L3:** Engineering manager — customer communication

## Post-Incident

Complete a blameless postmortem within 48 hours covering:
- Timeline of events
- Root cause analysis
- Action items with owners and due dates
- SLO/error budget impact
