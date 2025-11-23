# 🛡️ Disaster Recovery Guide

> **⚠️ Free/Open-Source Recovery**: This document contains enterprise disaster recovery options using cloud services. For free, single-user deployment, use the local backup procedures documented in RUNBOOK.md.

## Overview

This document outlines the comprehensive disaster recovery strategy for the Rabbit R1 Hub platform, ensuring business continuity and rapid recovery from various disaster scenarios.

## Table of Contents
- [Recovery Objectives](#recovery-objectives)
- [Disaster Scenarios](#disaster-scenarios)
- [Recovery Strategies](#recovery-strategies)
- [Backup Procedures](#backup-procedures)
- [Recovery Procedures](#recovery-procedures)
- [Failover Planning](#failover-planning)
- [Testing and Validation](#testing-and-validation)
- [Communication Plan](#communication-plan)

## Recovery Objectives

### Recovery Time Objectives (RTO)

| System Component | RTO Target | Criticality | Business Impact |
|------------------|------------|------------|-----------------|
| Web Application | 4 hours | High | Complete service outage |
| Database | 2 hours | Critical | Data loss, service unavailable |
| Cache Layer | 1 hour | Medium | Performance degradation |
| Load Balancer | 30 minutes | High | Service unavailable |
| Monitoring | 2 hours | Medium | Reduced visibility |
| External APIs | 4 hours | Low | Reduced functionality |

### Recovery Point Objectives (RPO)

| Data Type | RPO Target | Backup Frequency | Retention Period |
|-----------|------------|------------------|------------------|
| Database | 15 minutes | Continuous | 30 days |
| User Data | 1 hour | Hourly | 90 days |
| Configuration | 15 minutes | Continuous | 1 year |
| Logs | 1 hour | Hourly | 30 days |
| Static Assets | 24 hours | Daily | 90 days |

### Availability Targets
- **Overall System**: 99.9% uptime (8.76 hours downtime/month)
- **Critical Services**: 99.95% uptime (4.38 hours downtime/month)
- **Disaster Recovery**: 99% recovery success rate

## Disaster Scenarios

### Scenario Classification

#### Level 1 - Minor Incidents
- Single server failure
- Network connectivity issues
- Application bugs
- Minor data corruption

#### Level 2 - Major Incidents
- Data center outage
- Database corruption
- Security breach
- Significant performance degradation

#### Level 3 - Catastrophic Events
- Regional disaster
- Complete data loss
- Extended outage (>24 hours)
- Multiple system failures

### Specific Scenarios

#### 1. Database Corruption
**Impact**: Complete service outage, potential data loss
**Probability**: Medium
**Recovery Time**: 2-4 hours
**Recovery Strategy**: Point-in-time recovery from backups

#### 2. Data Center Outage
**Impact**: Complete service outage
**Probability**: Low
**Recovery Time**: 4-8 hours
**Recovery Strategy**: Failover to secondary region

#### 3. Security Breach
**Impact**: Data compromise, service disruption
**Probability**: Medium
**Recovery Time**: 4-24 hours
**Recovery Strategy**: Isolation, forensics, rebuild from clean backups

#### 4. Ransomware Attack
**Impact**: Data encryption, service outage
**Probability**: Low
**Recovery Time**: 24-72 hours
**Recovery Strategy**: Restore from immutable backups

#### 5. Natural Disaster
**Impact**: Infrastructure destruction
**Probability**: Very Low
**Recovery Time**: 24-48 hours
**Recovery Strategy**: Activate disaster recovery site

## Recovery Strategies

### Multi-Region Architecture
```yaml
# disaster-recovery/regions.yml
regions:
  primary:
    name: "us-east-1"
    role: "active"
    services:
      - web-servers
      - database-primary
      - cache-primary
      - load-balancer
    
  secondary:
    name: "us-west-2"
    role: "standby"
    services:
      - web-servers (warm standby)
      - database-replica
      - cache-replica
      - load-balancer (passive)
    
  disaster-recovery:
    name: "eu-west-1"
    role: "cold"
    services:
      - web-servers (cold)
      - database-backups
      - cache-empty
      - load-balancer (inactive)
```

### Database Replication Strategy
```sql
-- Primary-Replica Configuration
-- Primary Database (us-east-1)
SELECT pg_create_physical_replication_slot('replica_slot');

-- Replica Database (us-west-2)
SELECT pg_start_backup('backup_for_replica');
-- Create base backup
SELECT pg_stop_backup();

-- Streaming Replication Setup
-- postgresql.conf on primary
wal_level = replica
max_wal_senders = 3
max_replication_slots = 3
archive_mode = on
archive_command = 'cp %p /backup/archive/%f'

-- recovery.conf on replica
standby_mode = 'on'
primary_conninfo = 'host=primary-db port=5432 user=replicator'
restore_command = 'cp /backup/archive/%f %p'
```

### Application Failover Strategy
```javascript
// disaster-recovery/failover.js
class DisasterRecoveryManager {
  constructor() {
    this.regions = {
      primary: 'us-east-1',
      secondary: 'us-west-2',
      disaster: 'eu-west-1'
    };
    this.currentRegion = this.regions.primary;
    this.healthChecker = new HealthChecker();
    this.dnsManager = new DNSManager();
  }
  
  async initiateFailover(targetRegion) {
    console.log(`Initiating failover to ${targetRegion}`);
    
    // 1. Verify target region health
    const targetHealthy = await this.healthChecker.checkRegionHealth(targetRegion);
    if (!targetHealthy) {
      throw new Error(`Target region ${targetRegion} is not healthy`);
    }
    
    // 2. Promote replica database if needed
    if (targetRegion === this.regions.secondary) {
      await this.promoteDatabaseReplica(targetRegion);
    }
    
    // 3. Update DNS to point to new region
    await this.dnsManager.updateCNAME('rabbit-r1-hub.com', `${targetRegion}.elb.amazonaws.com`);
    
    // 4. Start application services in target region
    await this.startApplicationServices(targetRegion);
    
    // 5. Verify failover success
    const failoverSuccess = await this.verifyFailover(targetRegion);
    if (!failoverSuccess) {
      throw new Error('Failover verification failed');
    }
    
    this.currentRegion = targetRegion;
    console.log(`Failover to ${targetRegion} completed successfully`);
  }
  
  async promoteDatabaseReplica(region) {
    const k8s = new KubernetesClient(region);
    
    // Stop replica service
    await k8s.scaleDeployment('postgres-replica', 0);
    
    // Promote to primary
    await k8s.exec('postgres-replica-0', 'pg_ctl promote -D /var/lib/postgresql/data');
    
    // Update application configuration
    await k8s.updateConfigMap('app-config', {
      DATABASE_URL: `postgresql://postgres:password@postgres-primary.${region}.svc.cluster.local:5432/rabbit_r1`
    });
    
    // Start as primary
    await k8s.scaleDeployment('postgres-primary', 1);
  }
}
```

## Backup Procedures

### Automated Backup Strategy
```bash
#!/bin/bash
# scripts/backup.sh

set -euo pipefail

BACKUP_TYPE=${1:-"full"}
REGION=${2:-"us-east-1"}
RETENTION_DAYS=${3:-30}

TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_PREFIX="rabbit-r1-hub-${BACKUP_TYPE}-${TIMESTAMP}"

echo "Starting ${BACKUP_TYPE} backup for region ${REGION}"

case $BACKUP_TYPE in
  "database")
    # Database backup
    kubectl exec -it postgres-primary-0 -n database -- pg_dump \
      -U postgres \
      -h localhost \
      -F custom \
      -Z 9 \
      -f /tmp/${BACKUP_PREFIX}.dump \
      rabbit_r1
    
    # Copy to backup storage
    kubectl cp postgres-primary-0:/tmp/${BACKUP_PREFIX}.dump \
      s3://rabbit-r1-backups/database/${REGION}/${BACKUP_PREFIX}.dump
    
    # Upload to cloud storage
    aws s3 cp s3://rabbit-r1-backups/database/${REGION}/${BACKUP_PREFIX}.dump \
      s3://rabbit-r1-backups/dr/${BACKUP_PREFIX}.dump \
      --storage-class GLACIER \
      --region us-east-1
    
    # Clean up local
    kubectl exec postgres-primary-0 -n database -- rm /tmp/${BACKUP_PREFIX}.dump
    ;;
    
  "application")
    # Application configuration backup
    kubectl get configmaps,secrets,deployments,services -n production \
      -o yaml > /tmp/${BACKUP_PREFIX}-config.yaml
    
    # Upload to backup storage
    aws s3 cp /tmp/${BACKUP_PREFIX}-config.yaml \
      s3://rabbit-r1-backups/application/${REGION}/${BACKUP_PREFIX}-config.yaml
    
    # Clean up
    rm /tmp/${BACKUP_PREFIX}-config.yaml
    ;;
    
  "full")
    # Run both database and application backups
    ./scripts/backup.sh database $REGION $RETENTION_DAYS
    ./scripts/backup.sh application $REGION $RETENTION_DAYS
    
    # Create backup manifest
    cat > /tmp/${BACKUP_PREFIX}-manifest.json << EOF
{
  "backup_id": "${BACKUP_PREFIX}",
  "timestamp": "$(date -Iseconds)",
  "region": "${REGION}",
  "type": "full",
  "components": ["database", "application"],
  "retention_days": ${RETENTION_DAYS}
}
EOF
    
    aws s3 cp /tmp/${BACKUP_PREFIX}-manifest.json \
      s3://rabbit-r1-backups/manifests/${BACKUP_PREFIX}-manifest.json
    
    rm /tmp/${BACKUP_PREFIX}-manifest.json
    ;;
    
  *)
    echo "Usage: $0 <database|application|full> [region] [retention-days]"
    exit 1
    ;;
esac

# Clean up old backups
aws s3 ls s3://rabbit-r1-backups/${BACKUP_TYPE}/${REGION}/ | \
  while read -r line; do
    createDate=$(echo $line | awk '{print $1" "$2}')
    createDate=$(date -d"$createDate" +%s)
    olderThan=$(date -d"$RETENTION_DAYS days ago" +%s)
    if [[ $createDate -lt $olderThan ]]; then
      fileName=$(echo $line | awk '{print $4}')
      aws s3 rm s3://rabbit-r1-backups/${BACKUP_TYPE}/${REGION}/$fileName
    fi
  done

echo "Backup ${BACKUP_PREFIX} completed successfully"
```

### Cross-Region Replication
```bash
#!/bin/bash
# scripts/cross-region-backup.sh

SOURCE_REGION=${1:-"us-east-1"}
TARGET_REGIONS=${2:-"us-west-2,eu-west-1"}

echo "Starting cross-region backup replication from ${SOURCE_REGION}"

for region in $(echo $TARGET_REGIONS | tr ',' ' '); do
  echo "Replicating to ${region}..."
  
  # Replicate database backups
  aws s3 sync s3://rabbit-r1-backups/database/${SOURCE_REGION}/ \
    s3://rabbit-r1-backups/database/${region}/ \
    --delete \
    --storage-class STANDARD_IA \
    --region ${region}
  
  # Replicate application backups
  aws s3 sync s3://rabbit-r1-backups/application/${SOURCE_REGION}/ \
    s3://rabbit-r1-backups/application/${region}/ \
    --delete \
    --storage-class STANDARD_IA \
    --region ${region}
  
  # Replicate manifests
  aws s3 sync s3://rabbit-r1-backups/manifests/ \
    s3://rabbit-r1-backups/manifests-${region}/ \
    --delete \
    --region ${region}
  
  echo "Replication to ${region} completed"
done

echo "Cross-region backup replication completed"
```

## Recovery Procedures

### Database Recovery
```bash
#!/bin/bash
# scripts/recover-database.sh

BACKUP_ID=$1
TARGET_REGION=${2:-"us-west-2"}
RECOVERY_TYPE=${3:-"point-in-time"}

if [[ -z $BACKUP_ID ]]; then
  echo "Usage: $0 <backup-id> [target-region] [recovery-type]"
  exit 1
fi

echo "Starting database recovery from backup ${BACKUP_ID}"

# 1. Download backup from DR storage
aws s3 cp s3://rabbit-r1-backups/dr/${BACKUP_ID}.dump \
  /tmp/${BACKUP_ID}.dump

# 2. Stop application services
kubectl scale deployment rabbit-r1-hub --replicas=0 -n production

# 3. Prepare target database
kubectl exec -it postgres-primary-0 -n database -- psql -U postgres -c "
  DROP DATABASE IF EXISTS rabbit_r1;
  CREATE DATABASE rabbit_r1;
"

# 4. Restore database
kubectl cp /tmp/${BACKUP_ID}.dump \
  postgres-primary-0:/tmp/${BACKUP_ID}.dump -n database

kubectl exec -it postgres-primary-0 -n database -- pg_restore \
  -U postgres \
  -h localhost \
  -d rabbit_r1 \
  /tmp/${BACKUP_ID}.dump

# 5. Verify data integrity
kubectl exec -it postgres-primary-0 -n database -- psql -U postgres -c "
  SELECT COUNT(*) FROM projects;
  SELECT COUNT(*) FROM categories;
  SELECT COUNT(*) FROM users;
"

# 6. Restart application services
kubectl scale deployment rabbit-r1-hub --replicas=3 -n production

# 7. Verify application health
kubectl wait --for=condition=ready pod -l app=rabbit-r1-hub -n production --timeout=300s

# 8. Test application functionality
curl -f https://rabbit-r1-hub.com/health || {
  echo "Application health check failed"
  exit 1
}

# Clean up
rm /tmp/${BACKUP_ID}.dump
kubectl exec postgres-primary-0 -n database -- rm /tmp/${BACKUP_ID}.dump

echo "Database recovery completed successfully"
```

### Full System Recovery
```bash
#!/bin/bash
# scripts/full-recovery.sh

BACKUP_ID=$1
TARGET_REGION=${2:-"us-west-2"}

if [[ -z $BACKUP_ID || -z $TARGET_REGION ]]; then
  echo "Usage: $0 <backup-id> <target-region>"
  exit 1
fi

echo "Starting full system recovery to ${TARGET_REGION}"

# 1. Set kubectl context to target region
kubectl config use-context ${TARGET_REGION}

# 2. Recover infrastructure
terraform apply -var-file=disaster-recovery.tfvars \
  -var="region=${TARGET_REGION}" \
  -auto-approve

# 3. Recover application configuration
aws s3 cp s3://rabbit-r1-backups/manifests/${BACKUP_ID}-manifest.json \
  /tmp/manifest.json

MANIFEST_TIMESTAMP=$(jq -r '.timestamp' /tmp/manifest.json)
CONFIG_BACKUP="${BACKUP_ID}-config.yaml"

aws s3 cp s3://rabbit-r1-backups/application/${CONFIG_BACKUP} \
  /tmp/${CONFIG_BACKUP}

# 4. Apply configuration
kubectl apply -f /tmp/${CONFIG_BACKUP}

# 5. Recover database
./scripts/recover-database.sh $BACKUP_ID $TARGET_REGION

# 6. Update DNS to point to new region
aws route53 change-resource-record-sets \
  --hosted-zone-id Z1EXAMPLE12345 \
  --change-batch file://dns-update-${TARGET_REGION}.json

# 7. Update monitoring configuration
kubectl apply -f monitoring/ -n monitoring

# 8. Verify system health
./scripts/verify-recovery.sh $TARGET_REGION

# 9. Send notification
./scripts/notify-recovery-complete.sh $BACKUP_ID $TARGET_REGION

# Clean up
rm /tmp/manifest.json /tmp/${CONFIG_BACKUP}

echo "Full system recovery to ${TARGET_REGION} completed successfully"
```

## Failover Planning

### Automated Failover Script
```javascript
// disaster-recovery/automated-failover.js
class AutomatedFailover {
  constructor() {
    this.healthChecker = new HealthChecker();
    this.failoverManager = new DisasterRecoveryManager();
    this.alertManager = new AlertManager();
    this.dnsManager = new DNSManager();
  }
  
  async monitorAndFailover() {
    const healthStatus = await this.healthChecker.checkSystemHealth();
    
    if (healthStatus.overall === 'healthy') {
      return;
    }
    
    console.log('System health degraded, evaluating failover options...');
    
    // Determine failover strategy
    const failoverStrategy = await this.evaluateFailoverStrategy(healthStatus);
    
    if (failoverStrategy.shouldFailover) {
      await this.executeFailover(failoverStrategy);
    }
  }
  
  async evaluateFailoverStrategy(healthStatus) {
    const strategies = [
      {
        name: 'service_restart',
        condition: healthStatus.failedServices.length <= 2,
        impact: 'low',
        recoveryTime: '5 minutes'
      },
      {
        name: 'pod_restart',
        condition: healthStatus.failedPods.length <= 5,
        impact: 'medium',
        recoveryTime: '15 minutes'
      },
      {
        name: 'regional_failover',
        condition: healthStatus.regionHealthy === false,
        impact: 'high',
        recoveryTime: '2 hours'
      },
      {
        name: 'disaster_recovery',
        condition: healthStatus.multipleRegionsAffected === true,
        impact: 'critical',
        recoveryTime: '4 hours'
      }
    ];
    
    for (const strategy of strategies) {
      if (strategy.condition) {
        return {
          shouldFailover: strategy.name !== 'service_restart',
          strategy: strategy.name,
          impact: strategy.impact,
          recoveryTime: strategy.recoveryTime
        };
      }
    }
    
    return { shouldFailover: false };
  }
  
  async executeFailover(strategy) {
    console.log(`Executing failover strategy: ${strategy.strategy}`);
    
    // Send initial alert
    await this.alertManager.sendAlert({
      level: 'critical',
      message: `Initiating failover: ${strategy.strategy}`,
      impact: strategy.impact,
      estimatedRecoveryTime: strategy.recoveryTime
    });
    
    try {
      switch (strategy.strategy) {
        case 'service_restart':
          await this.restartServices();
          break;
        case 'pod_restart':
          await this.restartPods();
          break;
        case 'regional_failover':
          await this.failoverManager.initiateFailover('us-west-2');
          break;
        case 'disaster_recovery':
          await this.failoverManager.initiateFailover('eu-west-1');
          break;
      }
      
      await this.alertManager.sendAlert({
        level: 'info',
        message: `Failover completed successfully: ${strategy.strategy}`
      });
      
    } catch (error) {
      await this.alertManager.sendAlert({
        level: 'critical',
        message: `Failover failed: ${error.message}`
      });
      throw error;
    }
  }
}
```

### DNS Failover Configuration
```json
{
  "Comment": "Failover to secondary region",
  "Changes": [
    {
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "rabbit-r1-hub.com.",
        "Type": "A",
        "SetIdentifier": "primary-region",
        "Failover": "PRIMARY",
        "TTL": 60,
        "ResourceRecords": [
          {
            "Value": "1.2.3.4"
          }
        ],
        "HealthCheckId": "health-check-primary"
      }
    },
    {
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "rabbit-r1-hub.com.",
        "Type": "A",
        "SetIdentifier": "secondary-region",
        "Failover": "SECONDARY",
        "TTL": 60,
        "ResourceRecords": [
          {
            "Value": "5.6.7.8"
          }
        ],
        "HealthCheckId": "health-check-secondary"
      }
    }
  ]
}
```

## Testing and Validation

### Disaster Recovery Testing Schedule
```yaml
# disaster-recovery/testing-schedule.yml
testingSchedule:
  monthly:
    - name: "Backup Verification"
      type: "backup-integrity"
      duration: "2 hours"
      impact: "none"
      
  quarterly:
    - name: "Partial Failover Test"
      type: "service-failover"
      duration: "4 hours"
      impact: "minimal"
      
  semi-annually:
    - name: "Full Regional Failover"
      type: "regional-failover"
      duration: "8 hours"
      impact: "moderate"
      
  annually:
    - name: "Complete Disaster Recovery"
      type: "full-dr-test"
      duration: "24 hours"
      impact: "significant"
```

### DR Test Execution Script
```bash
#!/bin/bash
# scripts/dr-test.sh

TEST_TYPE=${1:-"backup-verification"}
TEST_ENVIRONMENT=${2:-"staging"}

echo "Starting DR test: ${TEST_TYPE} in ${TEST_ENVIRONMENT}"

case $TEST_TYPE in
  "backup-verification")
    echo "Testing backup integrity..."
    
    # Test latest backup
    LATEST_BACKUP=$(aws s3 ls s3://rabbit-r1-backups/database/${TEST_ENVIRONMENT}/ | \
      sort -r | head -n 1 | awk '{print $4}')
    
    echo "Testing backup: ${LATEST_BACKUP}"
    
    # Download and verify backup
    aws s3 cp s3://rabbit-r1-backups/database/${TEST_ENVIRONMENT}/${LATEST_BACKUP} \
      /tmp/test-backup.dump
    
    # Verify backup integrity
    pg_restore --list /tmp/test-backup.dump > /tmp/backup-contents.txt
    
    # Check for required tables
    REQUIRED_TABLES=("projects" "categories" "users")
    for table in "${REQUIRED_TABLES[@]}"; do
      if ! grep -q "TABLE public.${table}" /tmp/backup-contents.txt; then
        echo "❌ Missing table: ${table}"
        exit 1
      fi
    done
    
    echo "✅ Backup verification passed"
    rm /tmp/test-backup.dump /tmp/backup-contents.txt
    ;;
    
  "service-failover")
    echo "Testing service failover..."
    
    # Simulate service failure
    kubectl scale deployment rabbit-r1-hub --replicas=0 -n ${TEST_ENVIRONMENT}
    
    # Wait for failure detection
    sleep 60
    
    # Initiate recovery
    kubectl scale deployment rabbit-r1-hub --replicas=3 -n ${TEST_ENVIRONMENT}
    
    # Verify recovery
    kubectl wait --for=condition=ready pod -l app=rabbit-r1-hub -n ${TEST_ENVIRONMENT} --timeout=300s
    
    # Test functionality
    curl -f https://${TEST_ENVIRONMENT}.rabbit-r1-hub.com/health || {
      echo "❌ Service failover test failed"
      exit 1
    }
    
    echo "✅ Service failover test passed"
    ;;
    
  "regional-failover")
    echo "Testing regional failover..."
    
    # This would be a more complex test involving actual regional failover
    echo "Regional failover test requires manual execution"
    ;;
esac

echo "DR test ${TEST_TYPE} completed successfully"
```

## Communication Plan

### Incident Communication Matrix
```yaml
# disaster-recovery/communication.yml
communicationPlan:
  level1_incidents:
    notification_channels: ["slack", "email"]
    stakeholders: ["development_team", "ops_team"]
    communication_frequency: "hourly"
    escalation_threshold: "2 hours"
    
  level2_incidents:
    notification_channels: ["slack", "email", "sms"]
    stakeholders: ["development_team", "ops_team", "management"]
    communication_frequency: "30 minutes"
    escalation_threshold: "1 hour"
    
  level3_incidents:
    notification_channels: ["all_channels", "status_page"]
    stakeholders: ["all_stakeholders", "customers"]
    communication_frequency: "15 minutes"
    escalation_threshold: "30 minutes"
```

### Communication Templates
```bash
#!/bin/bash
# scripts/notify-incident.sh

INCIDENT_SEVERITY=$1
INCIDENT_DESCRIPTION=$2
ESTIMATED_RECOVERY=$3

case $INCIDENT_SEVERITY in
  "level1")
    MESSAGE="🟡 **Level 1 Incident**: ${INCIDENT_DESCRIPTION}
    
    **Impact**: Minimal service degradation
    **Estimated Recovery**: ${ESTIMATED_RECOVERY}
    **Next Update**: 1 hour
    "
    ;;
    
  "level2")
    MESSAGE="🟠 **Level 2 Incident**: ${INCIDENT_DESCRIPTION}
    
    **Impact**: Service partially unavailable
    **Estimated Recovery**: ${ESTIMATED_RECOVERY}
    **Next Update**: 30 minutes
    "
    ;;
    
  "level3")
    MESSAGE="🔴 **Level 3 Incident**: ${INCIDENT_DESCRIPTION}
    
    **Impact**: Major service outage
    **Estimated Recovery**: ${ESTIMATED_RECOVERY}
    **Next Update**: 15 minutes
    
    Check status page: https://status.rabbit-r1-hub.com
    "
    ;;
esac

# Send to Slack
curl -X POST "https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK" \
  -H 'Content-type: application/json' \
  --data "{\"text\":\"${MESSAGE}\"}"

# Send email
echo "${MESSAGE}" | mail -s "Rabbit R1 Hub Incident - ${INCIDENT_SEVERITY}" \
  ops-team@rabbit-r1-hub.com

# Update status page for Level 3
if [[ $INCIDENT_SEVERITY == "level3" ]]; then
  curl -X POST "https://api.statuspage.io/v1/pages/YOUR_PAGE/incidents" \
    -H "Authorization: OAuth YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"incident\": {
        \"name\": \"${INCIDENT_DESCRIPTION}\",
        \"status\": \"investigating\",
        \"impact_override\": \"critical\",
        \"body\": \"${MESSAGE}\"
      }
    }"
fi

echo "Incident notification sent for ${INCIDENT_SEVERITY}"
```

---

**Document Version**: 1.0.0  
**Last Updated**: November 23, 2025  
**Next Review**: February 23, 2026
