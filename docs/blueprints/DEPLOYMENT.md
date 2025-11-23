# 🚀 Deployment Guide

> **⚠️ Free/Open-Source Deployment**: This document contains both current Docker deployment instructions and future enterprise options. Only the Docker Compose section is required for free, single-user deployment.

## Overview

This document provides deployment procedures for the Rabbit R1 Hub across different environments, including local development and production deployments using Docker containerization.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Local Development](#local-development)
- [Docker Deployment](#docker-deployment)
- [Production Deployment](#production-deployment)
- [Monitoring & Health Checks](#monitoring--health-checks)
- [Rollback Procedures](#rollback-procedures)
- [Troubleshooting](#troubleshooting)
- [Future: Kubernetes Deployment](#future-kubernetes-deployment)

## Prerequisites

### System Requirements
- **Node.js**: 18.x or higher
- **Docker**: 20.10.x or higher
- **Docker Compose**: 2.0.x or higher
- **Git**: 2.30.x or higher

### Infrastructure Requirements
- **Minimum RAM**: 2GB for development, 4GB for production
- **Storage**: 10GB available space
- **Network**: Internet connection for external API calls
- **Network**: HTTPS port 443, HTTP port 80
- **Load Balancer**: Application Load Balancer (production)

### Security Requirements
- **SSL Certificate**: Valid TLS certificate
- **Domain**: Configured DNS records
- **API Keys**: GitHub, Discord, and analytics tokens
- **Secrets Management**: HashiCorp Vault or AWS Secrets Manager

## Environment Configuration

### Environment Variables

#### Development (.env.development)
```bash
# Application Configuration
NODE_ENV=development
PORT=3000
HOST=localhost

# API Configuration
API_GITHUB_TOKEN=your_github_dev_token
API_DISCORD_TOKEN=your_discord_dev_token
API_RATE_LIMIT=1000

# Cache Configuration
CACHE_ENABLED=true
CACHE_DURATION=300
REDIS_URL=redis://localhost:6379

# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/rabbit_r1_dev
DATABASE_POOL_SIZE=10

# Security Configuration
CORS_ORIGIN=http://localhost:3000
SESSION_SECRET=development_secret_change_in_production
JWT_SECRET=development_jwt_secret

# Monitoring Configuration
LOG_LEVEL=debug
METRICS_ENABLED=true
TRACING_ENABLED=false
```

#### Production (.env.production)
```bash
# Application Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# API Configuration
API_GITHUB_TOKEN=${GITHUB_TOKEN}
API_DISCORD_TOKEN=${DISCORD_TOKEN}
API_RATE_LIMIT=100

# Cache Configuration
CACHE_ENABLED=true
CACHE_DURATION=3600
REDIS_URL=${REDIS_CONNECTION_STRING}

# Database Configuration
DATABASE_URL=${DATABASE_CONNECTION_STRING}
DATABASE_POOL_SIZE=20
DATABASE_SSL_MODE=require

# Security Configuration
CORS_ORIGIN=https://rabbit-r1-hub.com
SESSION_SECRET=${SESSION_SECRET}
JWT_SECRET=${JWT_SECRET}

# Monitoring Configuration
LOG_LEVEL=info
METRICS_ENABLED=true
TRACING_ENABLED=true
SENTRY_DSN=${SENTRY_DSN}
```

### Configuration Files

#### nginx.conf
```nginx
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    
    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.github.com;" always;
    
    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=search:10m rate=5r/s;
    
    server {
        listen 80;
        server_name rabbit-r1-hub.com www.rabbit-r1-hub.com;
        return 301 https://$server_name$request_uri;
    }
    
    server {
        listen 443 ssl http2;
        server_name rabbit-r1-hub.com www.rabbit-r1-hub.com;
        
        ssl_certificate /etc/ssl/certs/rabbit-r1-hub.crt;
        ssl_certificate_key /etc/ssl/private/rabbit-r1-hub.key;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
        ssl_prefer_server_ciphers off;
        
        root /usr/share/nginx/html;
        index index.html;
        
        # Static Assets with Long Cache
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
            add_header Vary Accept-Encoding;
        }
        
        # HTML Files with Short Cache
        location ~* \.html$ {
            expires 1h;
            add_header Cache-Control "public, must-revalidate";
        }
        
        # API Rate Limiting
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # Search API with Stricter Rate Limit
        location /api/search {
            limit_req zone=search burst=10 nodelay;
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # Health Check Endpoint
        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }
        
        # Fallback to SPA
        location / {
            try_files $uri $uri/ /index.html;
        }
    }
}
```

## Local Development

### Quick Start
```bash
# Clone Repository
git clone https://github.com/Ghenghis/Rabbit-R0.git
cd Rabbit-R0

# Install Dependencies
cd web && npm install

# Start Development Server
npm run dev

# Alternative: Using Docker Compose
cd docker && docker-compose up -d
```

### Development Workflow
```bash
# Create Feature Branch
git checkout -b feature/new-feature

# Make Changes
# ... edit files ...

# Run Tests
npm test

# Lint Code
npm run lint

# Build for Testing
npm run build:dev

# Commit Changes
git add .
git commit -m "feat: add new feature"

# Push to Remote
git push origin feature/new-feature
```

## Docker Deployment

### Docker Compose Configuration
The application uses Docker Compose for multi-service orchestration:

```yaml
# docker/docker-compose.yml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: docker/Dockerfile
    ports:
      - "3000:80"
    environment:
      - NODE_ENV=production
      - API_GITHUB_TOKEN=${API_GITHUB_TOKEN}
    volumes:
      - ./web:/usr/share/nginx/html
      - ./js:/usr/share/nginx/html/js
      - ./css:/usr/share/nginx/html/css
    depends_on:
      - redis
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./docker/nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./docker/nginx/security.conf:/etc/nginx/conf.d/security.conf
      - ./web:/usr/share/nginx/html
    depends_on:
      - app
    restart: unless-stopped

volumes:
  redis_data:
```

### Dockerfile Configuration
```dockerfile
# docker/Dockerfile
FROM nginx:alpine

# Copy static files
COPY web/ /usr/share/nginx/html/
COPY js/ /usr/share/nginx/html/js/
COPY css/ /usr/share/nginx/html/css/

# Copy nginx configuration
COPY docker/nginx/nginx.conf /etc/nginx/nginx.conf
COPY docker/nginx/security.conf /etc/nginx/conf.d/security.conf

# Expose ports
EXPOSE 80 443

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

### Automated Deployment
```bash
# Deploy using Docker Compose
cd docker
docker-compose up -d

# Check deployment status
docker-compose ps
docker-compose logs

# Scale services if needed
docker-compose up -d --scale app=2
```

## Production Deployment

### Production Deployment Strategy
```bash
#!/bin/bash
# scripts/production-deploy.sh

set -e

NEW_VERSION=$1
echo "Deploying version $NEW_VERSION to production environment"

# Backup current deployment
docker-compose ps > /tmp/deployment-backup-$(date +%Y%m%d_%H%M%S).txt

# Deploy new version
cd docker
docker-compose down
docker-compose pull
docker-compose up -d

# Wait for deployment
sleep 30

# Health Check
HEALTH_CHECK=$(curl -f http://localhost:3000/health)
if [[ $HEALTH_CHECK != *"healthy"* ]]; then
    echo "Health check failed, rolling back"
    docker-compose down
    # Restore from backup would go here
    exit 1
fi

echo "✅ Production deployment successful"
```

### Production Configuration
```yaml
# docker/docker-compose.prod.yml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: docker/Dockerfile
    ports:
      - "3000:80"
    environment:
      - NODE_ENV=production
      - API_GITHUB_TOKEN=${API_GITHUB_TOKEN}
      - REDIS_URL=redis://redis:6379
    volumes:
      - ./web:/usr/share/nginx/html
      - ./js:/usr/share/nginx/html/js
      - ./css:/usr/share/nginx/html/css
    depends_on:
      - redis
    restart: unless-stopped
    deploy:
      replicas: 3
      resources:
        limits:
          memory: 512M
          cpus: '0.5'
        reservations:
          memory: 256M
          cpus: '0.25'

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 256M
          cpus: '0.25'

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./docker/nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./docker/nginx/security.conf:/etc/nginx/conf.d/security.conf
      - ./web:/usr/share/nginx/html
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 256M
          cpus: '0.25'

volumes:
  redis_data:
```

## Monitoring & Health Checks

### Health Check Endpoints
The application provides comprehensive health monitoring through the monitoring system:

```bash
# Basic health check
curl -s http://localhost:3000/health | jq .

# Detailed health check
curl -s http://localhost:3000/health/detailed | jq .
```

### Health Check Components
- **API Connectivity**: Tests `/health` endpoint response time
- **Resource Loading**: Verifies all critical resources loaded successfully  
- **Memory Usage**: Monitors browser memory utilization
- **Network Latency**: Measures network response times
- **Security Status**: Validates CSRF tokens and security headers

## Rollback Procedures

### Docker Rollback
```bash
#!/bin/bash
# scripts/rollback.sh

set -e

BACKUP_VERSION=$1
echo "Rolling back to version: $BACKUP_VERSION"

# Stop current deployment
docker-compose down

# Restore previous version
git checkout $BACKUP_VERSION
docker-compose up -d

# Verify rollback
sleep 30
HEALTH_CHECK=$(curl -f http://localhost:3000/health)
if [[ $HEALTH_CHECK != *"healthy"* ]]; then
    echo "Rollback failed"
    exit 1
fi

echo "✅ Rollback successful"
```

## Troubleshooting

### Common Docker Issues

#### Container Won't Start
```bash
# Check container logs
docker-compose logs app

# Check configuration
docker-compose config

# Rebuild container
docker-compose build --no-cache
docker-compose up -d
```

#### Health Check Failures
```bash
# Check health endpoint manually
curl -v http://localhost:3000/health

# Check monitoring system
docker-compose exec app curl -s http://localhost/health

# Review security configuration
docker-compose exec nginx nginx -t
```

## Future: Kubernetes Deployment

### Required Kubernetes Infrastructure

For teams wanting to deploy to Kubernetes, the following infrastructure would be needed:

#### 1. Kubernetes Manifests
```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: rabbit-r1-hub

# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: rabbit-r1-hub
  namespace: rabbit-r1-hub
spec:
  replicas: 3
  selector:
    matchLabels:
      app: rabbit-r1-hub
  template:
    metadata:
      labels:
        app: rabbit-r1-hub
    spec:
      containers:
      - name: rabbit-r1-hub
        image: rabbit-r1-hub:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "256Mi"
            cpu: "200m"
          limits:
            memory: "512Mi"
            cpu: "500m"
```

#### 2. Service Configuration
```yaml
# k8s/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: rabbit-r1-hub-service
  namespace: rabbit-r1-hub
spec:
  selector:
    app: rabbit-r1-hub
  ports:
  - port: 80
    targetPort: 80
  type: ClusterIP
```

#### 3. Ingress Configuration
```yaml
# k8s/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: rabbit-r1-hub-ingress
  namespace: rabbit-r1-hub
spec:
  rules:
  - host: rabbit-r1-hub.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: rabbit-r1-hub-service
            port:
              number: 80
```

#### 4. Configuration Management
```yaml
# k8s/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: rabbit-r1-hub-config
  namespace: rabbit-r1-hub
data:
  NODE_ENV: "production"
  API_GITHUB_TOKEN: "${API_GITHUB_TOKEN}"
```

### Kubernetes Deployment Commands
```bash
# Deploy to Kubernetes
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n rabbit-r1-hub
kubectl get services -n rabbit-r1-hub

# Scale deployment
kubectl scale deployment rabbit-r1-hub --replicas=5 -n rabbit-r1-hub

# Update deployment
kubectl set image deployment/rabbit-r1-hub rabbit-r1-hub=rabbit-r1-hub:v2.0.0 -n rabbit-r1-hub
```

**Note**: Kubernetes deployment is planned for future releases. Current production deployment uses Docker Compose as documented above.
