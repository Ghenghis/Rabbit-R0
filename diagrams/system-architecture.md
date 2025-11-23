# 🏗️ System Architecture Diagrams

> **📌 Universal Diagram Viewing**: 
> - **GitHub/GitLab**: Mermaid renders automatically ✅
> - **Windsurf/VS Code/Any IDE**: SVG images below ✅
> - **Free Open-Source**: Generated with Mermaid CLI
> - **Generate Images**: Run `npm run generate-diagrams`

## 🎨 Current Architecture (Production)

### Current Docker Infrastructure
![system-architecture-diagram-1.svg](images/system-architecture-diagram-1.svg)

### Current Data Flow
![system-architecture-diagram-2.svg](images/system-architecture-diagram-2.svg)

### Current Deployment
![system-architecture-diagram-3.svg](images/system-architecture-diagram-3.svg)

---

## 🎨 Future/Planned Architecture (For Reference)

> **⚠️ Note**: The following diagrams represent future/planned architecture and are not currently implemented.

### Future High-Level System Architecture
![system-architecture-diagram-4.svg](images/system-architecture-diagram-4.svg)

### Future Deployment Architecture
![system-architecture-diagram-5.svg](images/system-architecture-diagram-5.svg)

### Future Security Architecture
![system-architecture-diagram-6.svg](images/system-architecture-diagram-6.svg)

### Future Microservices Architecture
![system-architecture-diagram-7.svg](images/system-architecture-diagram-7.svg)

### Future Performance Monitoring Architecture
![system-architecture-diagram-8.svg](images/system-architecture-diagram-8.svg)

### Future Disaster Recovery Architecture
![system-architecture-diagram-9.svg](images/system-architecture-diagram-9.svg)

---

## 📝 Mermaid Source Code (For GitHub/Editing)

> **💡 Tip**: Edit the Mermaid code below, then run `npm run generate-diagrams` to update images

## Current Docker Infrastructure

```mermaid
graph TB
    subgraph "User Access"
        USER[User Browser]
    end
    
    subgraph "Docker Environment"
        NGINX[Nginx Web Server<br/>Port: 3000]
        REDIS[Redis Cache<br/>Port: 6379]
        APP[Static Web App<br/>Rabbit R1 Hub]
    end
    
    subgraph "Data Storage"
        DATA[Project Data<br/>357 Projects]
        STATIC[Static Assets<br/>CSS/JS/Images]
    end
    
    USER --> NGINX
    NGINX --> APP
    APP --> DATA
    APP --> STATIC
    APP -.-> REDIS
```

## Current Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Nginx
    participant App
    participant Data
    participant Redis
    
    User->>Nginx: HTTP Request
    Nginx->>App: Serve static files
    App->>Data: Load project database
    Data-->>App: Return 357 projects
    App->>Redis: Optional cache check
    Redis-->>App: Cache response (if available)
    App-->>Nginx: Rendered HTML
    Nginx-->>User: Response with Rabbit R1 interface
```

## Current Deployment

```mermaid
graph TB
    subgraph "Docker Host"
        subgraph "Docker Compose"
            CONTAINER[rabbit-r1-hub container]
            REDIS_CONTAINER[redis-cache container]
        end
        
        subgraph "Volumes"
            DATA_VOL[data/ volume]
            WEB_VOL[web/ volume]
            REDIS_VOL[redis-data volume]
        end
        
        subgraph "Network"
            NETWORK[r1-network<br/>172.20.0.0/16]
        end
    end
    
    subgraph "External Access"
        PORT_3000[Port 3000<br/>Main Application]
        PORT_6379[Port 6379<br/>Redis Cache]
    end
    
    CONTAINER --> DATA_VOL
    CONTAINER --> WEB_VOL
    REDIS_CONTAINER --> REDIS_VOL
    CONTAINER -.-> REDIS_CONTAINER
    CONTAINER --> NETWORK
    REDIS_CONTAINER --> NETWORK
    
    PORT_3000 --> CONTAINER
    PORT_6379 --> REDIS_CONTAINER
```

---

## Future/Planned Architecture (For Reference)

> **⚠️ Note**: The following diagrams represent future/planned architecture and are not currently implemented.

## High-Level System Architecture

```mermaid
graph TB
    subgraph "User Layer"
        A[Web Browser] --> B[Mobile Browser]
        A --> C[Desktop Browser]
    end
    
    subgraph "CDN/Edge Layer"
        D[Cloudflare CDN] --> E[Static Assets Cache]
        D --> F[API Gateway]
    end
    
    subgraph "Application Layer"
        G[Nginx Load Balancer] --> H[Web Server 1]
        G --> I[Web Server 2]
        G --> J[Web Server N]
        
        H --> K[Static File Server]
        I --> K
        J --> K
    end
    
    subgraph "Data Layer"
        L[Redis Cache] --> M[Project Database]
        M --> N[PostgreSQL]
        M --> O[Elasticsearch]
    end
    
    subgraph "Monitoring Layer"
        P[Prometheus] --> Q[Grafana]
        P --> R[AlertManager]
        S[Jaeger Tracing] --> P
    end
    
    A --> D
    B --> D
    C --> D
    F --> G
    K --> L
    K --> M
    H --> P
    I --> P
    J --> P
```

## Data Flow Architecture

```mermaid
sequenceDiagram
    participant User
    participant CDN
    participant Nginx
    participant App
    participant Redis
    participant DB
    
    User->>CDN: Request static assets
    CDN-->>User: Return cached assets
    
    User->>Nginx: Request application
    Nginx->>App: Forward request
    App->>Redis: Check cache
    alt Cache Hit
        Redis-->>App: Return cached data
    else Cache Miss
        App->>DB: Query database
        DB-->>App: Return data
        App->>Redis: Cache response
    end
    App-->>Nginx: Return response
    Nginx-->>User: Return rendered page
```

## Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        subgraph "Load Balancer Tier"
            LB[Application Load Balancer]
        end
        
        subgraph "Web Tier"
            W1[Web Server 1]
            W2[Web Server 2]
            W3[Web Server 3]
        end
        
        subgraph "Cache Tier"
            R1[Redis Master]
            R2[Redis Replica 1]
            R3[Redis Replica 2]
        end
        
        subgraph "Database Tier"
            DB1[PostgreSQL Master]
            DB2[PostgreSQL Replica]
        end
        
        subgraph "Search Tier"
            ES1[Elasticsearch Node 1]
            ES2[Elasticsearch Node 2]
            ES3[Elasticsearch Node 3]
        end
    end
    
    subgraph "Monitoring"
        PROM[Prometheus]
        GRAF[Grafana]
        ALERT[AlertManager]
    end
    
    LB --> W1
    LB --> W2
    LB --> W3
    
    W1 --> R1
    W2 --> R2
    W3 --> R3
    
    R1 --> DB1
    R2 --> DB1
    R3 --> DB1
    
    DB1 --> DB2
    
    W1 --> ES1
    W2 --> ES2
    W3 --> ES3
    
    W1 --> PROM
    W2 --> PROM
    W3 --> PROM
    
    PROM --> GRAF
    PROM --> ALERT
```

## Security Architecture

```mermaid
graph TB
    subgraph "Security Layers"
        subgraph "Network Security"
            WAF[Web Application Firewall]
            DDoS[DDoS Protection]
            SSL[SSL/TLS Termination]
        end
        
        subgraph "Application Security"
            AUTH[Authentication]
            AUTHZ[Authorization]
            CSP[Content Security Policy]
            XSS[XSS Protection]
        end
        
        subgraph "Data Security"
            ENC[Encryption at Rest]
            HASH[Data Hashing]
            BACKUP[Encrypted Backups]
        end
        
        subgraph "Infrastructure Security"
            IAM[Identity & Access Management]
            AUDIT[Audit Logging]
            SCAN[Vulnerability Scanning]
        end
    end
    
    User --> WAF
    WAF --> DDoS
    DDoS --> SSL
    SSL --> AUTH
    AUTH --> AUTHZ
    AUTHZ --> CSP
    CSP --> XSS
    XSS --> ENC
    ENC --> HASH
    HASH --> BACKUP
    
    IAM --> AUDIT
    AUDIT --> SCAN
```

## Microservices Architecture (Future State)

```mermaid
graph TB
    subgraph "API Gateway"
        GW[Kong Gateway]
    end
    
    subgraph "Core Services"
        AUTH_SVC[Auth Service]
        PROJECT_SVC[Project Service]
        SEARCH_SVC[Search Service]
        USER_SVC[User Service]
        NOTIFY_SVC[Notification Service]
    end
    
    subgraph "Data Services"
        USER_DB[(User DB)]
        PROJECT_DB[(Project DB)]
        SEARCH_ES[(Elasticsearch)]
        CACHE_REDIS[(Redis Cache)]
    end
    
    subgraph "External Services"
        GITHUB[GitHub API]
        DISCORD[Discord API]
        EMAIL[Email Service]
    end
    
    GW --> AUTH_SVC
    GW --> PROJECT_SVC
    GW --> SEARCH_SVC
    GW --> USER_SVC
    GW --> NOTIFY_SVC
    
    AUTH_SVC --> USER_DB
    PROJECT_SVC --> PROJECT_DB
    SEARCH_SVC --> SEARCH_ES
    USER_SVC --> USER_DB
    NOTIFY_SVC --> EMAIL
    
    PROJECT_SVC --> CACHE_REDIS
    SEARCH_SVC --> CACHE_REDIS
    
    PROJECT_SVC --> GITHUB
    NOTIFY_SVC --> DISCORD
```

## Performance Monitoring Architecture

```mermaid
graph TB
    subgraph "Application Monitoring"
        APM[Application Performance Monitoring]
        LOG[Log Aggregation]
        TRACE[Distributed Tracing]
    end
    
    subgraph "Infrastructure Monitoring"
        METRIC[Metrics Collection]
        HEALTH[Health Checks]
        RESOURCE[Resource Monitoring]
    end
    
    subgraph "Alerting & Visualization"
        DASH[Dashboards]
        ALERTS[Alert Management]
        REPORT[Reporting]
    end
    
    subgraph "Data Storage"
        TSDB[Time Series DB]
        LOGSTORE[Log Storage]
        TRACESTORE[Trace Storage]
    end
    
    APM --> METRIC
    LOG --> LOGSTORE
    TRACE --> TRACESTORE
    
    METRIC --> TSDB
    HEALTH --> TSDB
    RESOURCE --> TSDB
    
    TSDB --> DASH
    LOGSTORE --> DASH
    TRACESTORE --> DASH
    
    DASH --> ALERTS
    ALERTS --> REPORT
```

## Disaster Recovery Architecture

```mermaid
graph TB
    subgraph "Primary Region"
        PRIMARY_LB[Primary Load Balancer]
        PRIMARY_APP[Primary Application]
        PRIMARY_DB[Primary Database]
        PRIMARY_BACKUP[Primary Backup Storage]
    end
    
    subgraph "Secondary Region"
        SECONDARY_LB[Secondary Load Balancer]
        SECONDARY_APP[Secondary Application]
        SECONDARY_DB[Secondary Database]
        SECONDARY_BACKUP[Secondary Backup Storage]
    end
    
    subgraph "Backup Region"
        BACKUP_STORAGE[Long-term Backup Storage]
        ARCHIVE[Archive Storage]
    end
    
    PRIMARY_LB --> PRIMARY_APP
    PRIMARY_APP --> PRIMARY_DB
    PRIMARY_DB --> PRIMARY_BACKUP
    
    PRIMARY_BACKUP --> SECONDARY_BACKUP
    SECONDARY_BACKUP --> BACKUP_STORAGE
    BACKUP_STORAGE --> ARCHIVE
    
    SECONDARY_LB --> SECONDARY_APP
    SECONDARY_APP --> SECONDARY_DB
    
    PRIMARY_LB -.->|Failover| SECONDARY_LB
    PRIMARY_DB -.->|Replication| SECONDARY_DB
```
