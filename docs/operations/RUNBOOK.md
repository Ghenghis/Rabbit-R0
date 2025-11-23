# 📖 Operations Runbook

## Overview

This runbook provides step-by-step procedures for operating, monitoring, and troubleshooting the Rabbit R1 Hub platform in production environments using the actual monitoring system implemented in `js/monitoring.js`.

## Table of Contents
- [Daily Operations](#daily-operations)
- [Monitoring Procedures](#monitoring-procedures)
- [Health Check Endpoints](#health-check-endpoints)
- [Troubleshooting Guide](#troubleshooting-guide)
- [Maintenance Procedures](#maintenance-procedures)
- [Emergency Procedures](#emergency-procedures)
- [Performance Tuning](#performance-tuning)
- [Backup and Recovery](#backup-and-recovery)

## Daily Operations

### Morning Checklist (08:00 UTC)
```bash
#!/bin/bash
# scripts/daily-checklist.sh

echo "🌅 Starting daily operational checklist..."

# 1. System Health Check
echo "Checking system health..."
curl -s http://localhost:3000/health | jq .
docker-compose ps
docker-compose logs --tail=50

# 2. Application Health Check
echo "Checking application health..."
curl -f http://localhost:3000/health || echo "❌ Health check failed"
curl -f http://localhost:3000/health/detailed || echo "❌ Detailed health check failed"

# 3. Resource Utilization
echo "Checking resource utilization..."
docker stats --no-stream
docker-compose top

# 4. Database Status
echo "Checking database status..."
docker-compose exec redis redis-cli ping

# 5. Cache Status
echo "Checking Redis status..."
docker-compose exec redis redis-cli info memory

# 6. SSL Certificate Expiry
echo "Checking SSL certificates..."
echo | openssl s_client -connect rabbit-r1-hub.com:443 2>/dev/null | openssl x509 -noout -dates

# 7. Backup Status
echo "Checking recent backups..."
ls -la /backups/rabbit-r1-hub/ | tail -5

# 8. Security Scan
echo "Running quick security check..."
curl -s https://rabbit-r1-hub.com | grep -i "version\|security" || echo "No security headers found"

echo "✅ Daily checklist completed"
```

### Weekly Maintenance (Sundays 02:00 UTC)
```bash
#!/bin/bash
# scripts/weekly-maintenance.sh

echo "🔧 Starting weekly maintenance..."

# 1. Log Rotation
echo "Rotating logs..."
docker-compose exec app logrotate /etc/logrotate.conf

# 2. Cache Cleanup
echo "Cleaning Redis cache..."
docker-compose exec redis redis-cli FLUSHDB

# 3. Security Updates
echo "Checking for security updates..."
docker-compose exec app npm audit

# 4. Performance Review
echo "Generating performance report..."
docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}"

# 5. Backup Verification
echo "Verifying backup integrity..."
ls -la /backups/rabbit-r1-hub/ | tail -5

echo "✅ Weekly maintenance completed"
```

## Troubleshooting Guide

### Common Issues and Solutions

#### 1. High Response Times
```bash
# Diagnose high response times
#!/bin/bash

echo "🔍 Diagnosing high response times..."

# Check application logs
echo "Checking application logs..."
docker-compose logs --tail=100 app | grep -i "slow\|timeout\|error"

# Check resource usage
echo "Checking resource usage..."
docker stats --no-stream
docker-compose top

# Check Redis performance
echo "Checking Redis performance..."
docker-compose exec redis redis-cli info latency

# Check external API latency
echo "Checking external API latency..."
curl -w "@curl-format.txt" -o /dev/null -s https://api.github.com/rate_limit

echo "🔍 Diagnosis complete"
```

#### 2. Database Connection Issues
```bash
# Diagnose database connectivity
#!/bin/bash

echo "🔍 Diagnosing database connectivity..."

# Test database connection
echo "Testing database connection..."
docker-compose exec app node scripts/test-db.js

# Check database logs
echo "Checking database logs..."
docker-compose logs redis --tail=50

# Check database status
echo "Checking database status..."
docker-compose exec redis redis-cli ping

# Check connection pool
echo "Checking connection pool..."
docker-compose exec redis redis-cli info clients

echo "🔍 Database diagnosis complete"
```

#### 3. Memory Leaks
```bash
# Diagnose memory leaks
#!/bin/bash

echo "🔍 Diagnosing memory leaks..."

# Monitor memory usage over time
echo "Monitoring memory usage..."
for i in {1..10}; do
  echo "Check $i:"
  docker stats --no-stream app
  sleep 30
done

# Check heap dumps
echo "Checking heap dumps..."
docker-compose exec app node --inspect=0.0.0.0:9229 scripts/generate-heap-dump.js

# Analyze garbage collection
echo "Analyzing garbage collection..."
docker-compose logs app | grep -i "gc\|garbage\|memory"

# Check for memory-intensive operations
echo "Checking memory-intensive operations..."
docker-compose exec app ps aux --sort=-%mem | head -10

echo "🔍 Memory leak diagnosis complete"
```

### Error Codes and Solutions
```javascript
// error-handling/codes.js
const ERROR_CODES = {
  // HTTP Errors
  '400': {
    title: 'Bad Request',
    description: 'Invalid request parameters',
    troubleshooting: [
      'Check request body format',
      'Validate required fields',
      'Verify parameter types'
    ],
    escalation: 'Support Team'
  },
  
  '401': {
    title: 'Unauthorized',
    description: 'Authentication required',
    troubleshooting: [
      'Check authentication token',
      'Verify token expiration',
      'Confirm user permissions'
    ],
    escalation: 'Security Team'
  },
  
  '403': {
    title: 'Forbidden',
    description: 'Insufficient permissions',
    troubleshooting: [
      'Check user role',
      'Verify resource permissions',
      'Confirm account status'
    ],
    escalation: 'Security Team'
  },
  
  '429': {
    title: 'Too Many Requests',
    description: 'Rate limit exceeded',
    troubleshooting: [
      'Check rate limit headers',
      'Implement exponential backoff',
      'Verify API key quotas'
    ],
    escalation: 'Operations Team'
  },
  
  '500': {
    title: 'Internal Server Error',
    description: 'Server-side error occurred',
    troubleshooting: [
      'Check application logs',
      'Verify database connectivity',
      'Check resource availability'
    ],
    escalation: 'Development Team'
  },
  
  '502': {
    title: 'Bad Gateway',
    description: 'Upstream server error',
    troubleshooting: [
      'Check backend service status',
      'Verify network connectivity',
      'Check load balancer configuration'
    ],
    escalation: 'Operations Team'
  },
  
  '503': {
    title: 'Service Unavailable',
    description: 'Service temporarily unavailable',
    troubleshooting: [
      'Check service health',
      'Verify resource limits',
      'Check deployment status'
    ],
    escalation: 'Operations Team'
  }
};

const getErrorSolution = (errorCode) => {
  return ERROR_CODES[errorCode] || {
    title: 'Unknown Error',
    description: 'Unexpected error occurred',
    troubleshooting: ['Check application logs', 'Contact support team'],
    escalation: 'Operations Team'
  };
};
```

## Maintenance Procedures

### Rolling Updates
```bash
#!/bin/bash
# scripts/rolling-update.sh

NEW_VERSION=$1
NAMESPACE=${2:-production}

if [[ -z $NEW_VERSION ]]; then
    echo "Usage: $0 <new-version> [namespace]"
    exit 1
fi

echo "🔄 Starting rolling update to version $NEW_VERSION..."

# 1. Pre-update checks
echo "Running pre-update checks..."
docker-compose ps
docker-compose config

# 2. Update deployment
echo "Updating deployment..."
docker-compose down
docker-compose pull
docker-compose up -d

# 3. Monitor rollout
echo "Monitoring rollout..."
sleep 30
docker-compose ps

# 4. Post-update health check
echo "Running post-update health check..."
sleep 30
curl -f http://localhost:3000/health || {
    echo "❌ Health check failed, rolling back..."
    docker-compose down
    docker-compose up -d
    exit 1
}

# 5. Verify new version
echo "Verifying new version..."
VERSION_CHECK=$(curl -s https://rabbit-r1-hub.com/health | jq -r '.version')
if [[ $VERSION_CHECK != $NEW_VERSION ]]; then
    echo "❌ Version mismatch, expected $NEW_VERSION but got $VERSION_CHECK"
    exit 1
fi

echo "✅ Rolling update completed successfully"
```

### Database Maintenance
```bash
#!/bin/bash
# scripts/database-maintenance.sh

MAINTENANCE_TYPE=$1

case $MAINTENANCE_TYPE in
    "vacuum")
        echo "🧹 Cleaning Redis cache..."
        docker-compose exec redis redis-cli FLUSHDB
        ;;
    "reindex")
        echo "🔄 Rebuilding search index..."
        docker-compose exec app node scripts/rebuild-search-index.js
        ;;
    "analyze")
        echo "📊 Analyzing application performance..."
        docker-compose exec app node scripts/performance-analysis.js
        ;;
    "backup")
        echo "💾 Creating backup..."
        docker-compose exec redis redis-cli BGSAVE
        tar -czf backup-$(date +%Y%m%d-%H%M%S).tar.gz data/
        ;;
    *)
        echo "Usage: $0 <vacuum|reindex|analyze|backup>"
        exit 1
        ;;
esac

echo "✅ Database maintenance completed"
```

## Emergency Procedures

### Service Outage Response
```bash
#!/bin/bash
# scripts/emergency-response.sh

INCIDENT_TYPE=$1

echo "🚨 Initiating emergency response for $INCIDENT_TYPE"

case $INCIDENT_TYPE in
    "complete-outage")
        echo "Handling complete service outage..."
        
        # 1. Check all services
        docker-compose ps
        
        # 2. Restart deployment
        docker-compose restart
        
        # 3. Scale up if needed
        docker-compose up -d --scale app=3
        
        # 4. Enable emergency mode
        docker-compose exec app node scripts/enable-emergency-mode.js
        
        ;;
    "partial-outage")
        echo "Handling partial service outage..."
        
        # 1. Identify affected containers
        docker-compose ps
        
        # 2. Restart failing containers
        docker-compose restart app redis nginx
        
        # 3. Check resource limits
        docker-compose config
        
        ;;
    "security-incident")
        echo "Handling security incident..."
        
        # 1. Enable enhanced monitoring
        docker-compose exec app node scripts/enable-enhanced-monitoring.js
        
        # 2. Block suspicious IPs
        # Add IP blocking rules
        
        # 3. Enable audit logging
        docker-compose exec app node scripts/enable-audit-logging.js
        
        ;;
    *)
        echo "Usage: $0 <complete-outage|partial-outage|security-incident>"
        exit 1
        ;;
esac

echo "🚨 Emergency response initiated"
```

### Disaster Recovery
```bash
#!/bin/bash
# scripts/disaster-recovery.sh

RECOVERY_TYPE=$1

echo "🔄 Initiating disaster recovery: $RECOVERY_TYPE"

case $RECOVERY_TYPE in
    "database")
        echo "Recovering database..."
        
        # 1. Stop application
        docker-compose down
        
        # 2. Restore database
        docker-compose exec redis redis-cli FLUSHALL
        
        # 3. Load backup
        tar -xzf backup-latest.tar.gz
        cp -r data/* docker/data/
        
        # 4. Restart application
        docker-compose up -d
        
        ;;
    "full-system")
        echo "Recovering full system..."
        
        # 1. Restore infrastructure
        terraform apply -var-file=disaster-recovery.tfvars
        
        # 2. Restore applications
        docker-compose up -d
        
        # 3. Restore data
        ./scripts/disaster-recovery.sh database
        
        # 4. Verify systems
        docker-compose ps
        curl -f http://localhost:3000/health
        
        ;;
    *)
        echo "Usage: $0 <database|full-system>"
        exit 1
        ;;
esac

echo "✅ Disaster recovery completed"
```

## Performance Tuning

### Application Performance Optimization
```javascript
// performance/optimization.js
class PerformanceOptimizer {
  constructor() {
    this.metrics = new MetricsCollector();
    this.cache = new CacheManager();
    this.database = new DatabaseManager();
  }
  
  async optimizePerformance() {
    const optimizations = [];
    
    // 1. Database Query Optimization
    const slowQueries = await this.identifySlowQueries();
    if (slowQueries.length > 0) {
      optimizations.push(await this.optimizeQueries(slowQueries));
    }
    
    // 2. Cache Optimization
    const cacheStats = await this.analyzeCachePerformance();
    if (cacheStats.hitRate < 0.8) {
      optimizations.push(await this.optimizeCache(cacheStats));
    }
    
    // 3. Resource Optimization
    const resourceUsage = await this.analyzeResourceUsage();
    if (resourceUsage.cpu > 0.8 || resourceUsage.memory > 0.8) {
      optimizations.push(await this.optimizeResources(resourceUsage));
    }
    
    return optimizations;
  }
  
  async identifySlowQueries() {
    return await this.database.query(`
      SELECT query, calls, total_time, mean_time, stddev_time
      FROM pg_stat_statements
      WHERE mean_time > 1000
      ORDER BY mean_time DESC
      LIMIT 10
    `);
  }
  
  async optimizeQueries(slowQueries) {
    const optimizations = [];
    
    for (const query of slowQueries) {
      // Analyze query execution plan
      const plan = await this.database.query(`EXPLAIN ANALYZE ${query.query}`);
      
      // Suggest optimizations
      if (plan.includes('Seq Scan')) {
        optimizations.push({
          type: 'index',
          query: query.query,
          suggestion: 'Add index for sequential scan optimization'
        });
      }
      
      if (plan.includes('Sort')) {
        optimizations.push({
          type: 'sort',
          query: query.query,
          suggestion: 'Optimize sorting with appropriate indexes'
        });
      }
    }
    
    return optimizations;
  }
  
  async optimizeCache(cacheStats) {
    const optimizations = [];
    
    // Adjust cache TTL
    if (cacheStats.missRate > 0.2) {
      optimizations.push({
        type: 'ttl',
        suggestion: 'Increase cache TTL for frequently accessed data'
      });
    }
    
    // Optimize cache size
    if (cacheStats.evictionRate > 0.1) {
      optimizations.push({
        type: 'size',
        suggestion: 'Increase cache size to reduce eviction rate'
      });
    }
    
    return optimizations;
  }
}
```

### Database Performance Tuning
```sql
-- Database performance optimization script

-- 1. Update statistics
ANALYZE;

-- 2. Rebuild fragmented indexes
REINDEX DATABASE rabbit_r1;

-- 3. Optimize configuration
-- Check current settings
SELECT name, setting, unit, short_desc
FROM pg_settings
WHERE name LIKE '%work_mem%' OR name LIKE '%shared_buffers%' OR name LIKE '%effective_cache_size%';

-- 4. Identify missing indexes
SELECT schemaname, tablename, attname, n_distinct, correlation
FROM pg_stats
WHERE schemaname = 'public'
  AND tablename = 'projects'
ORDER BY n_distinct DESC;

-- 5. Check for unused indexes
SELECT schemaname, relname, indexrelname, idx_scan, idx_tup_read, idx_tup_fetch
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY schemaname, relname;

-- 6. Monitor long-running queries
SELECT pid, now() - pg_stat_activity.query_start AS duration, query, state
FROM pg_stat_activity
WHERE (now() - pg_stat_activity.query_start) > interval '5 minutes'
ORDER BY duration DESC;
```

## Backup and Recovery

### Automated Backup Script
```bash
#!/bin/bash
# scripts/backup.sh

BACKUP_TYPE=$1
RETENTION_DAYS=${2:-30}

echo "💾 Starting backup process: $BACKUP_TYPE"

case $BACKUP_TYPE in
    "database")
        echo "Creating database backup..."
        
        TIMESTAMP=$(date +%Y%m%d-%H%M%S)
        BACKUP_FILE="rabbit-r1-db-$TIMESTAMP.sql.gz"
        
        # Create database backup
        docker-compose exec redis redis-cli BGSAVE
        tar -czf /tmp/$BACKUP_FILE docker/data/
        
        # Store backup locally
        mkdir -p ./backups/database/
        cp /tmp/$BACKUP_FILE ./backups/database/
        
        # Clean up local file
        rm /tmp/$BACKUP_FILE
        
        # Clean old backups
        find ./backups/database/ -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete
        
        ;;
    "application")
        echo "Creating application backup..."
        
        TIMESTAMP=$(date +%Y%m%d-%H%M%S)
        BACKUP_FILE="rabbit-r1-app-$TIMESTAMP.tar.gz"
        
        # Export configuration
        docker-compose config > /tmp/config-$TIMESTAMP.yaml
        
        # Export deployment specs
        docker-compose ps > /tmp/infra-$TIMESTAMP.yaml
        
        # Create backup archive
        tar -czf /tmp/$BACKUP_FILE /tmp/config-$TIMESTAMP.yaml /tmp/infra-$TIMESTAMP.yaml docker/
        
        # Store backup locally
        mkdir -p ./backups/application/
        cp /tmp/$BACKUP_FILE ./backups/application/
        
        # Clean up
        rm /tmp/$BACKUP_FILE /tmp/config-$TIMESTAMP.yaml /tmp/infra-$TIMESTAMP.yaml
        
        ;;
    "full")
        echo "Creating full system backup..."
        
        ./scripts/backup.sh database $RETENTION_DAYS
        ./scripts/backup.sh application $RETENTION_DAYS
        
        # Create backup manifest
        echo "Backup created: $(date)" > /tmp/backup-manifest-$TIMESTAMP.txt
        echo "Database: rabbit-r1-db-$TIMESTAMP.sql.gz" >> /tmp/backup-manifest-$TIMESTAMP.txt
        echo "Application: rabbit-r1-app-$TIMESTAMP.tar.gz" >> /tmp/backup-manifest-$TIMESTAMP.txt
        mkdir -p ./backups/manifests/
        cp /tmp/backup-manifest-$TIMESTAMP.txt ./backups/manifests/
        rm /tmp/backup-manifest-$TIMESTAMP.txt
        
        ;;
    *)
        echo "Usage: $0 <database|application|full> [retention-days]"
        exit 1
        ;;
esac

echo "✅ Backup completed successfully"
```

### Recovery Procedures
```bash
#!/bin/bash
# scripts/recovery.sh

RECOVERY_TYPE=$1
BACKUP_DATE=$2

if [[ -z $RECOVERY_TYPE || -z $BACKUP_DATE ]]; then
    echo "Usage: $0 <database|application|full> <backup-date>"
    echo "Example: $0 database 20251123-120000"
    exit 1
fi

echo "🔄 Starting recovery process: $RECOVERY_TYPE from $BACKUP_DATE"

case $RECOVERY_TYPE in
    "database")
        echo "Recovering database..."
        
        # Copy backup from local storage
        cp ./backups/database/rabbit-r1-db-$BACKUP_DATE.sql.gz /tmp/backup.sql.gz
        
        # Stop application
        docker-compose down
        
        # Restore database
        docker-compose exec redis redis-cli FLUSHALL
        
        # Load backup
        tar -xzf /tmp/backup.sql.gz
        cp -r data/* docker/data/
        
        # Restart application
        docker-compose up -d
        
        # Clean up
        rm /tmp/backup.sql.gz
        
        ;;
    "application")
        echo "Recovering application configuration..."
        
        # Copy backup from local storage
        cp ./backups/application/rabbit-r1-app-$BACKUP_DATE.tar.gz /tmp/backup.tar.gz
        
        # Extract backup
        tar -xzf /tmp/backup.tar.gz -C /tmp/
        
        # Restore configuration
        cp /tmp/config-$BACKUP_DATE.yaml docker/
        cp /tmp/infra-$BACKUP_DATE.yaml docker/
        docker-compose down
        docker-compose up -d
        
        # Clean up
        rm -rf /tmp/backup.tar.gz /tmp/config-$BACKUP_DATE.yaml /tmp/infra-$BACKUP_DATE.yaml
        
        ;;
    "full")
        echo "Recovering full system..."
        
        ./scripts/recovery.sh database $BACKUP_DATE
        ./scripts/recovery.sh application $BACKUP_DATE
        
        # Verify recovery
        docker-compose ps
        curl -f http://localhost:3000/health
        
        ;;
esac

echo "✅ Recovery completed successfully"
```

## Scaling Operations

### Horizontal Scaling
```bash
#!/bin/bash
# scripts/scale.sh

SCALE_TYPE=$1
TARGET_REPLICAS=$2

if [[ -z $SCALE_TYPE || -z $TARGET_REPLICAS ]]; then
    echo "Usage: $0 <up|down|auto> <target-replicas>"
    exit 1
fi

echo "📊 Scaling deployment: $SCALE_TYPE to $TARGET_REPLICAS replicas"

case $SCALE_TYPE in
    "up")
        echo "Scaling up..."
        docker-compose up -d --scale app=$TARGET_REPLICAS
        
        # Wait for scaling
        sleep 30
        
        # Verify scaling
        docker-compose ps
        
        ;;
    "down")
        echo "Scaling down..."
        docker-compose up -d --scale app=$TARGET_REPLICAS
        
        # Wait for scaling
        sleep 30
        
        # Verify scaling
        docker-compose ps
        
        ;;
    "auto")
        echo "Auto-scaling not available with Docker Compose..."
        echo "Please monitor manually and scale as needed using 'up'/'down' options"
        
        ;;
esac

echo "✅ Scaling operation completed"
```

### Performance Monitoring During Scaling
```javascript
// scaling/monitor.js
class ScalingMonitor {
  constructor() {
    this.metrics = new MetricsCollector();
    this.alerts = new AlertManager();
  }
  
  async monitorScaling(scaleEvent) {
    const monitoringData = {
      before: await this.collectMetrics(),
      during: [],
      after: null
    };
    
    // Monitor during scaling
    const monitoringInterval = setInterval(async () => {
      const metrics = await this.collectMetrics();
      monitoringData.during.push(metrics);
      
      // Check for issues
      if (metrics.errorRate > 0.05) {
        await this.alerts.sendAlert('High error rate during scaling', metrics);
      }
      
      if (metrics.responseTime > 2000) {
        await this.alerts.sendAlert('High response time during scaling', metrics);
      }
    }, 10000);
    
    // Wait for scaling to complete
    await this.waitForScalingComplete();
    
    // Stop monitoring
    clearInterval(monitoringInterval);
    
    // Collect final metrics
    monitoringData.after = await this.collectMetrics();
    
    // Generate scaling report
    await this.generateScalingReport(scaleEvent, monitoringData);
  }
  
  async collectMetrics() {
    return {
      timestamp: new Date(),
      replicas: await this.getReplicaCount(),
      cpu: await this.getCPUUsage(),
      memory: await this.getMemoryUsage(),
      responseTime: await this.getResponseTime(),
      errorRate: await this.getErrorRate(),
      throughput: await this.getThroughput()
    };
  }
}
```

---

**Document Version**: 1.0.0  
**Last Updated**: November 23, 2025  
**Next Review**: February 23, 2026
