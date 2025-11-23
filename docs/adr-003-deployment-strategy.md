# ADR-003: Deployment Strategy

> **⚠️ Enterprise/Future Architecture**: This ADR documents cloud deployment strategies using paid services. For current free, single-user deployment, use the Docker Compose instructions in docs/operations/RUNBOOK.md. and Infrastructure

## Status
Accepted

## Context
The Rabbit R1 Hub platform requires a deployment strategy that ensures high availability, scalability, security, and maintainability. We need to support multiple environments (development, staging, production), enable continuous delivery, and provide disaster recovery capabilities while maintaining operational efficiency.

## Decision
We have selected a Kubernetes-based deployment strategy with GitOps workflows, multi-region architecture, and comprehensive observability.

### Container Strategy
- **Base Images**: Multi-stage Docker builds with minimal security footprints
- **Image Registry**: Amazon ECR with vulnerability scanning
- **Image Signing**: Notary for image integrity verification
- **Base Updates**: Automated base image updates with security patches

### Orchestration Platform
- **Kubernetes**: Primary orchestration platform (v1.28+)
- **Helm Charts**: Package management and deployment configuration
- **ArgoCD**: GitOps continuous delivery
- **Istio Service Mesh**: Advanced networking and security (future)

### Multi-Region Architecture
- **Primary Region**: us-east-1 (Virginia) - Active production
- **Secondary Region**: us-west-2 (Oregon) - Warm standby with active replication
- **DR Region**: eu-west-1 (Ireland) - Cold standby for disaster recovery

### Environment Strategy
```yaml
# environments/structure.yml
environments:
  development:
    purpose: "Feature development and testing"
    infrastructure: "Local Kubernetes (Docker Desktop/Minikube)"
    data: "Sample data, refreshed weekly"
    monitoring: "Basic logging and metrics"
    
  staging:
    purpose: "Pre-production testing and validation"
    infrastructure: "Shared cluster, production-like"
    data: "Anonymized production data snapshot"
    monitoring: "Full observability stack"
    
  production:
    purpose: "Live production traffic"
    infrastructure: "Dedicated multi-cluster setup"
    data: "Live production data"
    monitoring: "Comprehensive monitoring with alerting"
```

## Consequences

### Positive
- **Scalability**: Kubernetes enables automatic scaling based on demand
- **High Availability**: Multi-region deployment provides resilience
- **Consistency**: GitOps ensures infrastructure is version-controlled and reproducible
- **Security**: Container security scanning and network policies enhance security posture
- **Observability**: Comprehensive monitoring and logging for operational insights

### Negative
- **Complexity**: Kubernetes introduces significant operational complexity
- **Resource Requirements**: Higher infrastructure costs and resource consumption
- **Learning Curve**: Team needs extensive Kubernetes and DevOps training
- **Maintenance Overhead**: Multiple clusters and environments require ongoing maintenance

### Neutral
- **Vendor Lock-in**: Kubernetes is becoming standard but specific cloud services create lock-in
- **Team Structure**: Requires dedicated DevOps/SRE team for effective management

## Deployment Architecture

### Kubernetes Cluster Design
```yaml
# k8s/cluster-architecture.yml
clusterConfiguration:
  production:
    nodePools:
      - name: "system"
        instanceType: "t3.medium"
        minNodes: 3
        maxNodes: 5
        purpose: "Kubernetes system components"
        
      - name: "application"
        instanceType: "t3.large"
        minNodes: 3
        maxNodes: 20
        purpose: "Application workloads"
        
      - name: "database"
        instanceType: "r5.large"
        minNodes: 2
        maxNodes: 4
        purpose: "Stateful workloads, databases"
    
    networking:
      podCIDR: "10.244.0.0/16"
      serviceCIDR: "10.96.0.0/12"
      cni: "Calico with network policies"
      
    storage:
      primary: "EBS gp3 volumes"
      backup: "EFS for shared storage"
      database: "RDS PostgreSQL with Aurora replicas"
```

### Deployment Pipeline
```yaml
# .github/workflows/deploy.yml
name: Deploy to Kubernetes

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

environments:
  staging:
    url: https://staging.rabbit-r1-hub.com
  production:
    url: https://rabbit-r1-hub.com

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run tests
        run: npm run test:ci
      
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Build Docker image
        run: |
          docker build -t rabbit-r1-hub:${{ github.sha }} .
          docker push ${{ secrets.ECR_REGISTRY }}/rabbit-r1-hub:${{ github.sha }}
          
  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    environment: staging
    steps:
      - name: Deploy to staging
        run: |
          helm upgrade --install rabbit-r1-hub-staging ./helm/rabbit-r1-hub \
            --namespace staging \
            --set image.tag=${{ github.sha }} \
            --set environment=staging
            
  deploy-production:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    environment: production
    steps:
      - name: Deploy to production
        run: |
          helm upgrade --install rabbit-r1-hub-prod ./helm/rabbit-r1-hub \
            --namespace production \
            --set image.tag=${{ github.sha }} \
            --set environment=production \
            --wait --timeout=10m
```

## Infrastructure as Code

### Terraform Configuration
```hcl
# terraform/main.tf
provider "aws" {
  region = var.aws_region
}

module "eks_cluster" {
  source = "terraform-aws-modules/eks/aws"
  version = "~> 19.0"
  
  cluster_name    = var.cluster_name
  cluster_version = var.kubernetes_version
  subnets         = module.vpc.private_subnets
  vpc_id          = module.vpc.vpc_id
  
  node_groups = {
    system = {
      desired_capacity = 3
      max_capacity     = 5
      min_capacity     = 3
      instance_type    = "t3.medium"
      
      k8s_labels = {
        Environment = "production"
        NodePool    = "system"
      }
    }
    
    application = {
      desired_capacity = 3
      max_capacity     = 20
      min_capacity     = 3
      instance_type    = "t3.large"
      
      k8s_labels = {
        Environment = "production"
        NodePool    = "application"
      }
    }
  }
}

module "rds" {
  source = "terraform-aws-modules/rds/aws"
  version = "~> 5.0"
  
  identifier = var.db_identifier
  
  engine         = "postgres"
  engine_version = "15.3"
  instance_class = "db.r5.large"
  
  allocated_storage     = 100
  max_allocated_storage = 1000
  storage_encrypted     = true
  
  db_name  = "rabbit_r1"
  username = var.db_username
  password = var.db_password
  
  vpc_security_group_ids = [module.eks_cluster.cluster_security_group_id]
  subnet_ids             = module.vpc.private_subnets
  
  backup_retention_period = 30
  backup_window          = "03:00-04:00"
  maintenance_window     = "sun:04:00-sun:05:00"
  
  skip_final_snapshot = false
  final_snapshot_identifier = "${var.db_identifier}-final"
}
```

### Helm Chart Structure
```yaml
# helm/rabbit-r1-hub/Chart.yaml
apiVersion: v2
name: rabbit-r1-hub
description: Rabbit R1 Hub platform
type: application
version: 1.0.0
appVersion: "2.3.0"

dependencies:
  - name: postgresql
    version: 12.x.x
    repository: https://charts.bitnami.com/bitnami
    condition: postgresql.enabled
  - name: redis
    version: 17.x.x
    repository: https://charts.bitnami.com/bitnami
    condition: redis.enabled
```

## Monitoring and Observability

### Prometheus Configuration
```yaml
# monitoring/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

scrape_configs:
  - job_name: 'rabbit-r1-hub'
    kubernetes_sd_configs:
      - role: endpoints
        namespaces:
          names:
            - production
    
    relabel_configs:
      - source_labels: [__meta_kubernetes_service_name]
        action: keep
        regex: rabbit-r1-hub
        
      - source_labels: [__meta_kubernetes_endpoint_port_name]
        action: keep
        regex: metrics
        
  - job_name: 'kubernetes-nodes'
    kubernetes_sd_configs:
      - role: node
    relabel_configs:
      - action: labelmap
        regex: __meta_kubernetes_node_label_(.+)
```

### Grafana Dashboards
```json
{
  "dashboard": {
    "title": "Rabbit R1 Hub Overview",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{method}} {{route}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      }
    ]
  }
}
```

## Security Considerations

### Network Policies
```yaml
# k8s/network-policies.yml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: rabbit-r1-hub-netpol
  namespace: production
spec:
  podSelector:
    matchLabels:
      app: rabbit-r1-hub
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: ingress-nginx
    ports:
    - protocol: TCP
      port: 80
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: database
    ports:
    - protocol: TCP
      port: 5432
  - to: []
    ports:
    - protocol: TCP
      port: 53
    - protocol: UDP
      port: 53
```

### Pod Security Standards
```yaml
# k8s/pod-security.yml
apiVersion: v1
kind: Namespace
metadata:
  name: production
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/audit: restricted
    pod-security.kubernetes.io/warn: restricted
```

## Disaster Recovery

### Backup Strategy
```bash
#!/bin/bash
# scripts/backup-infrastructure.sh

# Backup Kubernetes resources
kubectl get all,configmaps,secrets,pvc -n production -o yaml > backup-k8s-$(date +%Y%m%d).yaml

# Backup etcd
ETCDCTL_API=3 etcdctl snapshot save backup-etcd-$(date +%Y%m%d).db \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key

# Backup RDS
aws rds create-db-snapshot \
  --db-instance-identifier rabbit-r1-prod \
  --db-snapshot-identifier rabbit-r1-backup-$(date +%Y%m%d)

# Upload to S3
aws s3 cp backup-$(date +%Y%m%d).yaml s3://rabbit-r1-backups/infrastructure/
aws s3 cp backup-etcd-$(date +%Y%m%d).db s3://rabbit-r1-backups/infrastructure/
```

### Recovery Procedures
```bash
#!/bin/bash
# scripts/recover-infrastructure.sh

BACKUP_DATE=$1
REGION=${2:-"us-west-2"}

# Restore Kubernetes resources
kubectl apply -f backup-k8s-$BACKUP_DATE.yaml

# Restore etcd (if needed)
ETCDCTL_API=3 etcdctl snapshot restore backup-etcd-$BACKUP_DATE.db \
  --data-dir /var/lib/etcd-restore

# Restore RDS
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier rabbit-r1-prod-recovered \
  --db-snapshot-identifier rabbit-r1-backup-$BACKUP_DATE \
  --availability-zone us-west-2a

# Update DNS to point to recovery region
aws route53 change-resource-record-sets \
  --hosted-zone-id Z1EXAMPLE12345 \
  --change-batch file://dns-recovery.json
```

## Future Considerations

### Service Mesh Integration
- **Istio**: Advanced traffic management and security
- **Linkerd**: Lightweight service mesh alternative
- **Consul Connect**: Service discovery and configuration

### Multi-Cloud Strategy
- **AWS**: Primary cloud provider
- **Google Cloud**: Potential secondary region
- **Azure**: Disaster recovery option

### Edge Computing
- **Cloudflare Workers**: Edge computing for global performance
- **AWS CloudFront**: CDN with edge functions
- **Fastly**: Advanced edge computing capabilities

---

**Date**: 2025-11-23  
**Status**: Accepted  
**Deciders**: DevOps Team, Architecture Committee, Security Team  
**Consulted**: Development Team, Product Management, Infrastructure Team
