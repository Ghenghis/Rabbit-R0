# ADR-002: Database Selection and Architecture

## Status
Accepted

## Context
The Rabbit R1 Hub platform requires a robust database solution to handle various data types including user profiles, project metadata, search indexes, analytics data, and real-time collaboration data. We need a database that can scale horizontally, provide strong consistency, support complex queries, and integrate well with our chosen technology stack.

## Decision
We have selected PostgreSQL as the primary database with Redis for caching and session management, supplemented by Elasticsearch for search functionality.

### Primary Database: PostgreSQL 15
- **Relational Data**: User accounts, projects, categories, permissions
- **ACID Compliance**: Strong consistency for critical business data
- **JSON Support**: Flexible schema for project metadata and configurations
- **Full-Text Search**: Built-in search capabilities for basic search needs
- **Extensions**: PostGIS for geospatial data, pg_stat_statements for monitoring

### Caching Layer: Redis 7
- **Session Storage**: User sessions and authentication tokens
- **Query Caching**: Frequently accessed project data and search results
- **Rate Limiting**: API rate limiting and throttling
- **Real-time Data**: Pub/Sub for real-time collaboration features

### Search Engine: Elasticsearch 8
- **Advanced Search**: Full-text search with relevance scoring
- **Aggregations**: Analytics and faceted search capabilities
- **Performance**: Optimized for complex search queries
- **Scalability**: Horizontal scaling for search workloads

## Consequences

### Positive
- **Data Integrity**: PostgreSQL's ACID compliance ensures data consistency
- **Performance**: Multi-layer caching provides excellent response times
- **Search Capabilities**: Elasticsearch provides powerful search functionality
- **Scalability**: Each component can scale independently based on workload
- **Maturity**: All technologies are mature with extensive community support

### Negative
- **Complexity**: Multiple database systems increase operational complexity
- **Data Synchronization**: Need to maintain consistency between systems
- **Resource Requirements**: Higher memory and CPU requirements for multiple databases
- **Backup Complexity**: Need to coordinate backups across multiple systems

### Neutral
- **Learning Curve**: Team needs to be proficient in multiple database technologies
- **Cost**: Higher infrastructure costs but better performance and scalability

## Alternatives Considered

### MongoDB + Redis
**Pros**: Flexible schema, good for rapid development, built-in sharding
**Cons**: Weaker consistency guarantees, less mature transaction support, limited relational capabilities

### MySQL + Redis
**Pros**: Mature, widely used, good performance for read-heavy workloads
**Cons**: Limited JSON support compared to PostgreSQL, fewer advanced features

### PostgreSQL Only
**Pros**: Simpler architecture, single system to manage
**Cons**: Search performance may not meet requirements for complex queries

### DynamoDB + Elasticsearch
**Pros**: Fully managed, automatic scaling, excellent performance
**Cons**: Vendor lock-in, higher costs, limited query capabilities

## Database Schema Design

### Core Tables
```sql
-- Users and authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    link VARCHAR(500) NOT NULL,
    author_id UUID REFERENCES users(id),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Indexing Strategy
```sql
-- Performance indexes
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_author ON projects(author_id);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX idx_projects_metadata ON projects USING gin(metadata);

-- Full-text search index
CREATE INDEX idx_projects_search ON projects USING gin(
    to_tsvector('english', name || ' ' || COALESCE(description, ''))
);
```

## Data Migration Strategy

### Phase 1: Initial Setup
- Create database schema with migrations
- Implement data validation and constraints
- Set up backup and recovery procedures

### Phase 2: Data Import
- Migrate existing project data
- Validate data integrity
- Update application to use new schema

### Phase 3: Optimization
- Analyze query patterns and optimize indexes
- Implement partitioning for large tables
- Set up read replicas for improved performance

## Performance Considerations

### Connection Pooling
```javascript
// Database configuration
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20, // Maximum number of connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### Caching Strategy
```javascript
// Multi-level caching
class CacheManager {
  async getProject(projectId) {
    // L1: In-memory cache
    let project = this.memoryCache.get(`project:${projectId}`);
    if (project) return project;
    
    // L2: Redis cache
    project = await this.redis.get(`project:${projectId}`);
    if (project) {
      this.memoryCache.set(`project:${projectId}`, project);
      return project;
    }
    
    // L3: Database
    project = await this.database.getProject(projectId);
    await this.redis.set(`project:${projectId}`, project, { ttl: 3600 });
    this.memoryCache.set(`project:${projectId}`, project);
    
    return project;
  }
}
```

## Backup and Recovery

### Backup Strategy
```bash
#!/bin/bash
# Daily backup script
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# PostgreSQL backup
pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME \
  --format=custom \
  --compress=9 \
  --file=/backups/postgres_$TIMESTAMP.dump

# Redis backup
redis-cli --rdb /backups/redis_$TIMESTAMP.rdb

# Elasticsearch backup
curl -X PUT "elasticsearch:9200/_snapshot/backup/snapshot_$TIMESTAMP"

# Upload to cloud storage
aws s3 cp /backups/ s3://rabbit-r1-backups/$(date +%Y%m%d)/ --recursive
```

### Recovery Procedures
```bash
#!/bin/bash
# Recovery script
BACKUP_DATE=$1

# Restore PostgreSQL
pg_restore -h $DB_HOST -U $DB_USER -d $DB_NAME \
  --clean --if-exists \
  /backups/postgres_$BACKUP_DATE.dump

# Restore Redis
redis-cli --rdb /backups/redis_$BACKUP_DATE.rdb

# Restore Elasticsearch
curl -X POST "elasticsearch:9200/_snapshot/backup/snapshot_$BACKUP_DATE/_restore"
```

## Monitoring and Maintenance

### Database Monitoring
```sql
-- Query performance monitoring
SELECT 
  query,
  calls,
  total_time,
  mean_time,
  stddev_time
FROM pg_stat_statements 
ORDER BY total_time DESC 
LIMIT 10;

-- Index usage monitoring
SELECT 
  schemaname,
  relname,
  indexrelname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes 
ORDER BY idx_scan DESC;
```

### Maintenance Tasks
```sql
-- Regular maintenance
-- Update statistics
ANALYZE;

-- Rebuild indexes
REINDEX DATABASE rabbit_r1;

-- Clean up dead rows
VACUUM ANALYZE;
```

## Future Considerations

### Scaling Strategies
- **Read Replicas**: Implement read replicas for read-heavy workloads
- **Partitioning**: Partition large tables by date or category
- **Sharding**: Consider horizontal sharding for very large datasets
- **CQRS**: Implement Command Query Responsibility Segregation for complex workloads

### Technology Upgrades
- **PostgreSQL 16**: Evaluate new features and performance improvements
- **Redis Cluster**: Implement for high availability and scaling
- **Elasticsearch Updates**: Regular updates for security and performance
- **Alternative Databases**: Consider specialized databases for specific use cases

---

**Date**: 2025-11-23  
**Status**: Accepted  
**Deciders**: Development Team, Database Architects, DevOps Team  
**Consulted**: Security Team, Performance Team, Product Management
