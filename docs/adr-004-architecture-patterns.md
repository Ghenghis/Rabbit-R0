# ADR-004: Architecture Patterns and Design Decisions

## Status
Accepted

## Context
The Rabbit R1 Hub platform requires architectural patterns that support scalability, maintainability, and future growth. We need to choose patterns that enable independent development and deployment of components while maintaining system coherence and performance.

## Decision
We have adopted a microservices architecture with Domain-Driven Design (DDD) principles, Event-Driven Architecture for communication, and CQRS for complex operations.

### Architecture Patterns
- **Microservices**: Decompose system into loosely coupled services
- **Domain-Driven Design**: Organize code around business domains
- **Event-Driven Architecture**: Use events for service communication
- **CQRS**: Separate read and write operations for complex domains
- **API Gateway**: Single entry point for external clients
- **Circuit Breaker**: Handle failures gracefully across services

### Service Decomposition
```yaml
# services/architecture.yml
services:
  user_service:
    domain: "User Management"
    responsibilities:
      - "Authentication and authorization"
      - "User profile management"
      - "Permission management"
    database: "PostgreSQL"
    cache: "Redis"
    
  project_service:
    domain: "Project Management"
    responsibilities:
      - "Project CRUD operations"
      - "Project metadata management"
      - "Project categorization"
    database: "PostgreSQL"
    cache: "Redis"
    
  search_service:
    domain: "Search and Discovery"
    responsibilities:
      - "Full-text search"
      - "Project recommendations"
      - "Search analytics"
    database: "Elasticsearch"
    cache: "Redis"
    
  notification_service:
    domain: "Communication"
    responsibilities:
      - "Email notifications"
      - "Real-time updates"
      - "Alert management"
    database: "PostgreSQL"
    queue: "RabbitMQ"
    
  analytics_service:
    domain: "Business Intelligence"
    responsibilities:
      - "Usage analytics"
      - "Performance metrics"
      - "Business reporting"
    database: "PostgreSQL + TimescaleDB"
    cache: "Redis"
```

## Consequences

### Positive
- **Scalability**: Services can scale independently based on demand
- **Maintainability**: Smaller, focused services are easier to maintain
- **Team Autonomy**: Teams can work independently on different services
- **Technology Diversity**: Different services can use optimal technologies
- **Resilience**: Failure in one service doesn't cascade to others

### Negative
- **Complexity**: Increased operational complexity and overhead
- **Network Latency**: Inter-service communication adds latency
- **Data Consistency**: Maintaining consistency across services is challenging
- **Testing Complexity**: End-to-end testing becomes more difficult
- **Monitoring Overhead**: Need to monitor multiple services

### Neutral
- **Development Speed**: Initial development is slower, but long-term velocity increases
- **Resource Usage**: More infrastructure resources required

## Service Communication Patterns

### Synchronous Communication
```javascript
// API Gateway pattern
class APIGateway {
  constructor() {
    this.userService = new UserServiceClient();
    this.projectService = new ProjectServiceClient();
    this.searchService = new SearchServiceClient();
  }
  
  async getProjectWithAuthor(projectId) {
    const [project, author] = await Promise.all([
      this.projectService.getProject(projectId),
      this.userService.getUser(project.authorId)
    ]);
    
    return {
      ...project,
      author: {
        id: author.id,
        username: author.username,
        avatar: author.avatar
      }
    };
  }
}
```

### Asynchronous Communication
```javascript
// Event-driven architecture
class EventBus {
  constructor() {
    this.kafka = new KafkaClient();
    this.eventHandlers = new Map();
  }
  
  async publishEvent(event) {
    await this.kafka.send('rabbit-r1-events', {
      id: generateUUID(),
      type: event.type,
      data: event.data,
      timestamp: new Date().toISOString(),
      version: '1.0'
    });
  }
  
  subscribe(eventType, handler) {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, []);
    }
    this.eventHandlers.get(eventType).push(handler);
  }
}

// Event publishing example
class ProjectService {
  async createProject(projectData) {
    const project = await this.repository.create(projectData);
    
    await this.eventBus.publishEvent({
      type: 'PROJECT_CREATED',
      data: {
        projectId: project.id,
        authorId: project.authorId,
        category: project.category
      }
    });
    
    return project;
  }
}
```

## Data Management Patterns

### Database per Service
```sql
-- User service database
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Project service database
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    author_id UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Event Sourcing for Critical Operations
```javascript
// Event sourcing pattern
class EventStore {
  constructor() {
    this.events = new Map(); // In production, use database
  }
  
  async saveEvents(aggregateId, events, expectedVersion) {
    const currentEvents = this.events.get(aggregateId) || [];
    
    if (currentEvents.length !== expectedVersion) {
      throw new Error('Concurrency conflict');
    }
    
    const newEvents = events.map(event => ({
      ...event,
      id: generateUUID(),
      timestamp: new Date().toISOString(),
      version: currentEvents.length + 1
    }));
    
    this.events.set(aggregateId, [...currentEvents, ...newEvents]);
    return newEvents;
  }
  
  async getEvents(aggregateId, fromVersion = 0) {
    const events = this.events.get(aggregateId) || [];
    return events.filter(event => event.version > fromVersion);
  }
}

// Aggregate root
class Project {
  constructor() {
    this.id = null;
    this.name = null;
    this.description = null;
    this.category = null;
    this.version = 0;
    this.uncommittedEvents = [];
  }
  
  static create(name, description, category, authorId) {
    const project = new Project();
    project.applyEvent({
      type: 'PROJECT_CREATED',
      data: { name, description, category, authorId }
    });
    return project;
  }
  
  applyEvent(event) {
    switch (event.type) {
      case 'PROJECT_CREATED':
        this.id = generateUUID();
        this.name = event.data.name;
        this.description = event.data.description;
        this.category = event.data.category;
        this.authorId = event.data.authorId;
        break;
      case 'PROJECT_UPDATED':
        Object.assign(this, event.data.changes);
        break;
    }
    this.version++;
    this.uncommittedEvents.push(event);
  }
}
```

## CQRS Implementation

### Command Side
```javascript
// Command handlers
class ProjectCommandHandler {
  constructor(eventStore, projectRepository) {
    this.eventStore = eventStore;
    this.projectRepository = projectRepository;
  }
  
  async handleCreateProject(command) {
    const project = Project.create(
      command.name,
      command.description,
      command.category,
      command.authorId
    );
    
    await this.eventStore.saveEvents(project.id, project.uncommittedEvents, 0);
    
    // Update read model
    await this.updateReadModel(project);
    
    project.uncommittedEvents = [];
    return project.id;
  }
  
  async handleUpdateProject(command) {
    const events = await this.eventStore.getEvents(command.projectId);
    const project = Project.fromEvents(events);
    
    project.applyEvent({
      type: 'PROJECT_UPDATED',
      data: { changes: command.changes }
    });
    
    await this.eventStore.saveEvents(
      command.projectId,
      project.uncommittedEvents,
      project.version - project.uncommittedEvents.length
    );
    
    await this.updateReadModel(project);
    
    project.uncommittedEvents = [];
    return project;
  }
}
```

### Query Side
```javascript
// Read model optimization
class ProjectQueryHandler {
  constructor(readDatabase) {
    this.readDatabase = readDatabase;
  }
  
  async getProject(projectId) {
    return await this.readDatabase.projects.findOne({
      where: { id: projectId },
      include: [
        {
          model: this.readDatabase.users,
          as: 'author',
          attributes: ['id', 'username', 'avatar']
        }
      ]
    });
  }
  
  async searchProjects(query) {
    const whereClause = {};
    
    if (query.category) {
      whereClause.category = query.category;
    }
    
    if (query.search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${query.search}%` } },
        { description: { [Op.iLike]: `%${query.search}%` } }
      ];
    }
    
    return await this.readDatabase.projects.findAll({
      where: whereClause,
      include: [
        {
          model: this.readDatabase.users,
          as: 'author',
          attributes: ['id', 'username']
        }
      ],
      limit: query.limit || 20,
      offset: (query.page - 1) * (query.limit || 20),
      order: [['created_at', 'DESC']]
    });
  }
}
```

## Resilience Patterns

### Circuit Breaker
```javascript
// Circuit breaker implementation
class CircuitBreaker {
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold || 5;
    this.timeout = options.timeout || 60000;
    this.resetTimeout = options.resetTimeout || 30000;
    
    this.failureCount = 0;
    this.lastFailureTime = null;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
  }
  
  async execute(operation) {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.resetTimeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }
    
    try {
      const result = await operation();
      
      if (this.state === 'HALF_OPEN') {
        this.reset();
      }
      
      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }
  
  recordFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    
    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
    }
  }
  
  reset() {
    this.failureCount = 0;
    this.state = 'CLOSED';
    this.lastFailureTime = null;
  }
}

// Usage example
class ServiceClient {
  constructor(serviceUrl) {
    this.serviceUrl = serviceUrl;
    this.circuitBreaker = new CircuitBreaker({
      failureThreshold: 5,
      timeout: 60000,
      resetTimeout: 30000
    });
  }
  
  async callService(endpoint, data) {
    return await this.circuitBreaker.execute(async () => {
      const response = await fetch(`${this.serviceUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error(`Service call failed: ${response.status}`);
      }
      
      return response.json();
    });
  }
}
```

### Retry Pattern
```javascript
// Exponential backoff retry
class RetryPolicy {
  constructor(options = {}) {
    this.maxAttempts = options.maxAttempts || 3;
    this.baseDelay = options.baseDelay || 1000;
    this.maxDelay = options.maxDelay || 10000;
    this.backoffMultiplier = options.backoffMultiplier || 2;
  }
  
  async execute(operation) {
    let lastError;
    
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt === this.maxAttempts) {
          throw error;
        }
        
        const delay = Math.min(
          this.baseDelay * Math.pow(this.backoffMultiplier, attempt - 1),
          this.maxDelay
        );
        
        await this.sleep(delay);
      }
    }
    
    throw lastError;
  }
  
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

## Monitoring and Observability

### Distributed Tracing
```javascript
// OpenTelemetry integration
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-otlp-http');

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({
    url: 'http://jaeger:14268/api/traces'
  }),
  instrumentations: [getNodeAutoInstrumentations()]
});

sdk.start();

// Manual instrumentation
class ProjectService {
  async createProject(projectData) {
    const tracer = opentelemetry.trace.getTracer('project-service');
    const span = tracer.startSpan('createProject');
    
    try {
      span.setAttributes({
        'project.name': projectData.name,
        'project.category': projectData.category,
        'user.id': projectData.authorId
      });
      
      const project = await this.repository.create(projectData);
      
      span.addEvent('project_created', {
        'project.id': project.id
      });
      
      return project;
    } catch (error) {
      span.recordException(error);
      throw error;
    } finally {
      span.end();
    }
  }
}
```

### Metrics Collection
```javascript
// Prometheus metrics
const client = require('prom-client');

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

const activeConnections = new client.Gauge({
  name: 'websocket_connections_active',
  help: 'Number of active WebSocket connections'
});

// Middleware for Express
function metricsMiddleware(req, res, next) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestDuration
      .labels(req.method, req.route?.path || req.path, res.statusCode.toString())
      .observe(duration);
  });
  
  next();
}
```

## Future Considerations

### Service Mesh Integration
- **Istio**: Advanced traffic management and security policies
- **Observability**: Built-in tracing and metrics collection
- **Security**: mTLS between services

### Event Sourcing Expansion
- **Snapshotting**: Optimize event loading for large aggregates
- **Event Versioning**: Handle schema evolution in events
- **Compensation**: Implement sagas for distributed transactions

### GraphQL Federation
- **Schema Stitching**: Combine schemas from multiple services
- **Federation**: Delegate field resolution to appropriate services
- **Performance**: Optimize query execution across services

---

**Date**: 2025-11-23  
**Status**: Accepted  
**Deciders**: Architecture Team, Development Leads, DevOps Team  
**Consulted**: Security Team, Performance Team, Product Management
