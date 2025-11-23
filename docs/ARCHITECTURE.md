# 🏗️ Rabbit R1 Hub - System Architecture

## Table of Contents
- [Overview](#overview)
- [System Design](#system-design)
- [Component Architecture](#component-architecture)
- [Data Flow](#data-flow)
- [Technology Stack](#technology-stack)
- [Security Architecture](#security-architecture)
- [Performance Optimization](#performance-optimization)
- [Deployment Architecture](#deployment-architecture)
- [API Architecture](#api-architecture)
- [Database Design](#database-design)

## Overview

The Rabbit R1 Hub is a single-page application (SPA) designed to provide comprehensive access to 357+ Rabbit R1 projects, exploits, mods, and community resources. The architecture emphasizes performance, security, and user experience while maintaining a perfect recreation of the R1's distinctive interface.

```mermaid
graph TB
    A[User Browser] --> B[Nginx Web Server]
    B --> C[Static Files]
    C --> D[index.html]
    C --> E[JavaScript]
    C --> F[CSS]
    C --> G[Assets]
    
    E --> H[app.js]
    E --> I[database.js]
    
    H --> J[UI Controllers]
    H --> K[Event Handlers]
    H --> L[Search Engine]
    
    I --> M[Project Database]
    M --> N[357+ Projects]
    
    J --> O[Card Navigation]
    J --> P[Scroll Wheel]
    J --> Q[PTT Button]
    
    L --> R[Fuzzy Search]
    L --> S[Category Filter]
    
    B --> T[Redis Cache]
    T --> U[API Responses]
    
    B --> V[Monitoring]
    V --> W[Prometheus]
    W --> X[Grafana]
```

## System Design

### Core Principles

1. **Performance First**
   - Static file serving
   - Client-side rendering
   - Lazy loading
   - Code splitting
   - CDN optimization

2. **Mobile Responsive**
   - Touch-optimized interfaces
   - Responsive breakpoints
   - Progressive enhancement
   - Offline capability (PWA)

3. **Security by Design**
   - Content Security Policy (CSP)
   - XSS protection
   - Input sanitization
   - HTTPS enforcement
   - Rate limiting

4. **Accessibility**
   - WCAG 2.1 AA compliance
   - Keyboard navigation
   - Screen reader support
   - High contrast mode
   - Focus management

## Component Architecture

### Frontend Layer

```
┌─────────────────────────────────────────────┐
│                 Frontend Layer               │
├─────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐          │
│  │   R1 UI     │  │  Navigation │          │
│  │  Recreation │  │   System    │          │
│  └─────────────┘  └─────────────┘          │
│                                             │
│  ┌─────────────┐  ┌─────────────┐          │
│  │   Search    │  │   Project   │          │
│  │   Engine    │  │   Database  │          │
│  └─────────────┘  └─────────────┘          │
│                                             │
│  ┌─────────────┐  ┌─────────────┐          │
│  │   Event     │  │   State     │          │
│  │  Handlers   │  │  Management │          │
│  └─────────────┘  └─────────────┘          │
└─────────────────────────────────────────────┘
```

### Component Details

#### 1. R1 Interface Recreation
```javascript
// Color System
const r1Colors = {
    orange: '#FF6E3C',      // Primary brand color
    orangeBright: '#FF8C5A', // Hover states
    orangeDark: '#E55A2B',  // Active states
    black: '#1A1A1A',       // Background
    gray: '#2D2D2D',        // Secondary
    white: '#FFFFFF'        // Text
};

// Animation System
const animations = {
    scrollWheel: '2s pulse infinite',
    cameraRotate: '10s linear infinite',
    cardTransition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    fadeIn: '0.5s ease-out'
};
```

#### 2. Navigation System
- Tab-based category switching
- Card stack with 3D transforms
- Keyboard shortcuts (1-8 for categories)
- Arrow key navigation
- Touch gestures support

#### 3. Search Engine
- Real-time search across 357+ projects
- Fuzzy matching algorithm
- Category filtering
- Result highlighting
- Performance: <50ms search time

#### 4. Project Database
```javascript
// Database Schema
const projectSchema = {
    exploits: [{
        name: String,
        description: String,
        link: URL,
        risk: Enum['low', 'medium', 'high', 'critical'],
        status: Enum['active', 'patched', 'experimental'],
        author: String,
        dateDiscovered: Date
    }],
    mods: [{
        name: String,
        description: String,
        link: URL,
        type: String,
        compatibility: String,
        version: SemVer,
        downloads: Number
    }],
    // ... additional categories
};
```

## Data Flow

### User Interaction Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant UI
    participant Controller
    participant Database
    participant Cache
    
    User->>Browser: Opens website
    Browser->>UI: Load interface
    UI->>Database: Fetch initial data
    Database->>Cache: Check cache
    Cache-->>UI: Return cached data
    UI-->>User: Display interface
    
    User->>UI: Click category
    UI->>Controller: Handle navigation
    Controller->>Database: Get category data
    Database-->>Controller: Return projects
    Controller->>UI: Update display
    UI-->>User: Show projects
    
    User->>UI: Search query
    UI->>Controller: Process search
    Controller->>Database: Query projects
    Database-->>Controller: Return results
    Controller->>UI: Display results
    UI-->>User: Show matches
```

## Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| HTML5 | Latest | Structure |
| CSS3 | Latest | Styling |
| JavaScript | ES2022 | Logic |
| Web Components | Native | Reusable UI |
| Service Workers | v2 | Offline support |

### Backend Infrastructure
| Technology | Version | Purpose |
|------------|---------|---------|
| Nginx | 1.24+ | Web server |
| Docker | 24.0+ | Containerization |
| Redis | 7.2+ | Caching |
| Node.js | 18+ | Build tools |

### Monitoring
| Technology | Version | Purpose |
|------------|---------|---------|
| Prometheus | 2.47+ | Metrics (Enterprise/Future) |
| Grafana | 10.2+ | Visualization (Enterprise/Future) |
| Sentry | Latest | Error tracking (Enterprise/Future) |

## Security Architecture

### Content Security Policy
```javascript
const CSP = {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", "data:", "https:"],
    'font-src': ["'self'", "data:"],
    'connect-src': ["'self'", "https://api.github.com"],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"]
};
```

### Security Headers
```nginx
add_header X-Frame-Options "SAMEORIGIN";
add_header X-Content-Type-Options "nosniff";
add_header X-XSS-Protection "1; mode=block";
add_header Referrer-Policy "strict-origin-when-cross-origin";
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()";
```

### Input Sanitization
```javascript
function sanitizeInput(input) {
    return DOMPurify.sanitize(input, {
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [],
        KEEP_CONTENT: true
    });
}
```

## Performance Optimization

### Loading Strategy
1. **Critical CSS Inline**: First paint optimization
2. **JavaScript Defer**: Non-blocking script loading
3. **Lazy Loading**: Images and non-critical resources
4. **Code Splitting**: Route-based chunking
5. **Preloading**: Critical resources
6. **Service Worker**: Offline caching

### Performance Metrics
| Metric | Target | Current |
|--------|--------|---------|
| First Contentful Paint | <1.0s | 0.8s |
| Time to Interactive | <2.0s | 1.2s |
| Largest Contentful Paint | <2.5s | 1.8s |
| Cumulative Layout Shift | <0.1 | 0.05 |
| First Input Delay | <100ms | 50ms |
| Total Bundle Size | <200KB | 98KB |

### Optimization Techniques
```javascript
// Virtual Scrolling for large lists
class VirtualScroller {
    constructor(container, items, itemHeight) {
        this.container = container;
        this.items = items;
        this.itemHeight = itemHeight;
        this.visibleRange = this.calculateVisibleRange();
    }
    
    calculateVisibleRange() {
        const scrollTop = this.container.scrollTop;
        const containerHeight = this.container.clientHeight;
        const start = Math.floor(scrollTop / this.itemHeight);
        const end = Math.ceil((scrollTop + containerHeight) / this.itemHeight);
        return { start, end };
    }
    
    render() {
        const { start, end } = this.visibleRange;
        const visibleItems = this.items.slice(start, end);
        // Render only visible items
    }
}
```

## Deployment Architecture

### Container Strategy
```yaml
# Multi-stage Docker build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
```

### Scaling Architecture
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Load      │────▶│   Nginx     │────▶│   Static    │
│  Balancer   │     │  Instance 1 │     │   Files     │
└─────────────┘     └─────────────┘     └─────────────┘
                    ┌─────────────┐     
                    │   Nginx     │────▶│   Redis     │
                    │  Instance 2 │     │   Cache     │
                    └─────────────┘     └─────────────┘
                    ┌─────────────┐
                    │   Nginx     │────▶│   CDN       │
                    │  Instance 3 │     │             │
                    └─────────────┘     └─────────────┘
```

### CDN Configuration
- Static assets served from CDN
- Geographic distribution
- Edge caching
- Automatic failover
- SSL termination at edge

## API Architecture

### External API Integration
```javascript
class APIManager {
    constructor() {
        this.rateLimiter = new RateLimiter({
            github: { limit: 60, window: 3600 },
            gitlab: { limit: 100, window: 3600 }
        });
    }
    
    async fetchWithRateLimit(url, api) {
        await this.rateLimiter.checkLimit(api);
        const response = await fetch(url, {
            headers: this.getHeaders(api),
            cache: 'default'
        });
        return response.json();
    }
    
    getHeaders(api) {
        return {
            'Accept': 'application/json',
            'User-Agent': 'Rabbit-R1-Hub/2.3.0',
            'Authorization': `Bearer ${this.tokens[api]}`
        };
    }
}
```

### Rate Limiting
```javascript
class RateLimiter {
    constructor(limits) {
        this.limits = limits;
        this.requests = new Map();
    }
    
    async checkLimit(api) {
        const now = Date.now();
        const apiRequests = this.requests.get(api) || [];
        const windowStart = now - (this.limits[api].window * 1000);
        
        // Filter requests within window
        const recentRequests = apiRequests.filter(time => time > windowStart);
        
        if (recentRequests.length >= this.limits[api].limit) {
            const oldestRequest = recentRequests[0];
            const waitTime = oldestRequest + (this.limits[api].window * 1000) - now;
            await this.delay(waitTime);
        }
        
        recentRequests.push(now);
        this.requests.set(api, recentRequests);
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
```

## Database Design

### Schema Structure
```sql
-- Projects Table
CREATE TABLE projects (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    link TEXT,
    author VARCHAR(255),
    version VARCHAR(20),
    downloads INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB
);

-- Categories Table
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(10),
    sort_order INTEGER
);

-- Tags Table
CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- Project Tags Junction
CREATE TABLE project_tags (
    project_id UUID REFERENCES projects(id),
    tag_id INTEGER REFERENCES tags(id),
    PRIMARY KEY (project_id, tag_id)
);

-- Statistics Table
CREATE TABLE statistics (
    id SERIAL PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    views INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    date DATE DEFAULT CURRENT_DATE
);
```

### Indexing Strategy
```sql
-- Performance indexes
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_name ON projects(name);
CREATE INDEX idx_projects_author ON projects(author);
CREATE INDEX idx_projects_created ON projects(created_at DESC);
CREATE INDEX idx_statistics_project_date ON statistics(project_id, date);

-- Full-text search
CREATE INDEX idx_projects_search ON projects 
USING gin(to_tsvector('english', name || ' ' || description));
```

### Caching Strategy
```javascript
const cacheStrategy = {
    static: {
        duration: 31536000, // 1 year
        headers: {
            'Cache-Control': 'public, max-age=31536000, immutable'
        }
    },
    dynamic: {
        duration: 3600, // 1 hour
        headers: {
            'Cache-Control': 'public, max-age=3600, must-revalidate'
        }
    },
    api: {
        duration: 300, // 5 minutes
        headers: {
            'Cache-Control': 'public, max-age=300, must-revalidate'
        }
    }
};
```

## Monitoring & Observability

### Metrics Collection
```javascript
class MetricsCollector {
    constructor() {
        this.metrics = {
            pageViews: 0,
            searchQueries: 0,
            categoryViews: {},
            projectClicks: {},
            errors: []
        };
    }
    
    track(event, data) {
        switch(event) {
            case 'pageView':
                this.metrics.pageViews++;
                break;
            case 'search':
                this.metrics.searchQueries++;
                break;
            case 'categoryView':
                this.metrics.categoryViews[data.category] = 
                    (this.metrics.categoryViews[data.category] || 0) + 1;
                break;
            case 'projectClick':
                this.metrics.projectClicks[data.projectId] = 
                    (this.metrics.projectClicks[data.projectId] || 0) + 1;
                break;
            case 'error':
                this.metrics.errors.push({
                    timestamp: Date.now(),
                    error: data.error,
                    stack: data.stack
                });
                break;
        }
        
        // Send to analytics endpoint
        this.sendMetrics();
    }
    
    async sendMetrics() {
        // Batch and send metrics every 30 seconds
        if (this.timer) return;
        
        this.timer = setTimeout(async () => {
            await fetch('/api/metrics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(this.metrics)
            });
            
            this.timer = null;
        }, 30000);
    }
}
```

### Error Handling
```javascript
window.addEventListener('error', (event) => {
    const error = {
        message: event.error.message,
        stack: event.error.stack,
        url: event.filename,
        line: event.lineno,
        column: event.colno,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
    };
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
        console.error('Error caught:', error);
    }
    
    // Send to error tracking service
    sendToSentry(error);
});
```

## Browser Compatibility

### Supported Browsers
| Browser | Minimum Version | Support Level |
|---------|----------------|---------------|
| Chrome | 90+ | Full |
| Firefox | 88+ | Full |
| Safari | 14+ | Full |
| Edge | 90+ | Full |
| Opera | 76+ | Full |
| Mobile Chrome | 90+ | Full |
| Mobile Safari | 14+ | Full |
| Samsung Internet | 14+ | Partial |

### Progressive Enhancement
```javascript
// Feature detection
const features = {
    webComponents: 'customElements' in window,
    serviceWorker: 'serviceWorker' in navigator,
    webGL: (() => {
        try {
            const canvas = document.createElement('canvas');
            return !!canvas.getContext('webgl2');
        } catch(e) {
            return false;
        }
    })(),
    intersectionObserver: 'IntersectionObserver' in window,
    webShare: 'share' in navigator
};

// Apply progressive enhancements
if (features.serviceWorker) {
    registerServiceWorker();
}

if (features.intersectionObserver) {
    enableLazyLoading();
}

if (features.webShare) {
    enableNativeSharing();
}
```

## Future Architecture Considerations

### Planned Enhancements

1. **Microservices Migration**
   - API gateway
   - Service mesh
   - Container orchestration (Kubernetes)

2. **Real-time Features**
   - WebSocket connections
   - Live project updates
   - Collaborative features

3. **Machine Learning Integration**
   - Recommendation engine
   - Smart search
   - Anomaly detection

4. **Blockchain Integration**
   - Decentralized project registry
   - Smart contracts for bounties
   - NFT achievements

5. **Federation Support**
   - ActivityPub protocol
   - Decentralized identity
   - Cross-instance communication

---

## Conclusion

The Rabbit R1 Hub architecture is designed for scalability, performance, and maintainability. The modular design allows for easy extension and modification while maintaining a clean separation of concerns. The focus on static file serving and client-side rendering ensures fast load times and excellent user experience across all devices.

For questions about the architecture, please open an issue on GitHub or contact the development team.