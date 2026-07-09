# Deploy the full stack (postgres + api + frontend) to a local Kubernetes cluster.
# Prerequisites: docker, kubectl, and a cluster (Docker Desktop K8s, minikube, or kind)

param(
    [ValidateSet("docker-desktop", "minikube", "kind", "none")]
    [string]$Cluster = "docker-desktop"
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

Write-Host "Building Docker images..."
docker build -t todo-api:latest "$Root/api"
docker build -t todo-frontend:latest "$Root/frontend"

switch ($Cluster) {
    "minikube" {
        Write-Host "Loading images into minikube..."
        minikube image load todo-api:latest
        minikube image load todo-frontend:latest
    }
    "kind" {
        Write-Host "Loading images into kind..."
        kind load docker-image todo-api:latest
        kind load docker-image todo-frontend:latest
    }
    "docker-desktop" {
        Write-Host "Using Docker Desktop Kubernetes (images available locally)..."
    }
    "none" {
        Write-Host "Skipping image load — ensure cluster can pull todo-api:latest and todo-frontend:latest"
    }
}

Write-Host "Applying Kubernetes manifests..."
kubectl apply -k "$Root/k8s"

Write-Host "Waiting for pods to become ready..."
kubectl wait --for=condition=ready pod -l app.kubernetes.io/part-of=todo-list -n todo-list --timeout=180s

Write-Host ""
Write-Host "Stack is up in namespace 'todo-list'"
Write-Host ""
kubectl get pods,svc -n todo-list
Write-Host ""
Write-Host "Access the app:"
Write-Host "  NodePort:  http://localhost:30080"
Write-Host "  Ingress:   http://todo.local  (add '127.0.0.1 todo.local' to hosts file)"
Write-Host ""
Write-Host "Useful commands:"
Write-Host "  kubectl get pods -n todo-list"
Write-Host "  kubectl logs -n todo-list -l app=todo-api -f"
Write-Host "  kubectl delete -k k8s/   # tear down"
