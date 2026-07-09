#!/usr/bin/env bash
set -euo pipefail

CLUSTER="${1:-docker-desktop}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "Building Docker images..."
docker build -t todo-api:latest "$ROOT/api"
docker build -t todo-frontend:latest "$ROOT/frontend"

case "$CLUSTER" in
  minikube)
    echo "Loading images into minikube..."
    minikube image load todo-api:latest
    minikube image load todo-frontend:latest
    ;;
  kind)
    echo "Loading images into kind..."
    kind load docker-image todo-api:latest
    kind load docker-image todo-frontend:latest
    ;;
  docker-desktop)
    echo "Using Docker Desktop Kubernetes..."
    ;;
  none)
    echo "Skipping image load..."
    ;;
  *)
    echo "Unknown cluster: $CLUSTER (use: docker-desktop, minikube, kind, none)"
    exit 1
    ;;
esac

echo "Applying Kubernetes manifests..."
kubectl apply -k "$ROOT/k8s"

echo "Waiting for pods to become ready..."
kubectl wait --for=condition=ready pod -l app.kubernetes.io/part-of=todo-list -n todo-list --timeout=180s

echo ""
echo "Stack is up in namespace 'todo-list'"
kubectl get pods,svc -n todo-list
echo ""
echo "Access the app:"
echo "  NodePort:  http://localhost:30080"
echo "  Ingress:   http://todo.local  (add '127.0.0.1 todo.local' to /etc/hosts)"
