# 📡 Rabbit R1 Hub - API Specification

## Version: 2.3.0
## Base URL: https://api.rabbit-r1-hub.com/v1
## Format: RESTful JSON API

---

## Table of Contents
- [Authentication](#authentication)
- [Rate Limiting](#rate-limiting)
- [Error Handling](#error-handling)
- [Endpoints](#endpoints)
  - [Projects](#projects)
  - [Categories](#categories)
  - [Search](#search)
  - [Statistics](#statistics)
  - [Community](#community)
  - [Updates](#updates)
- [Webhooks](#webhooks)
- [WebSocket API](#websocket-api)
- [External APIs](#external-apis)
- [Data Models](#data-models)
- [Examples](#examples)

---

## Authentication

Currently, the API is public and does not require authentication for read operations. Future versions will support:

```http
Authorization: Bearer <token>
X-API-Key: <api_key>
```

### Future Authentication Flow
```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Auth
    participant Database
    
    Client->>API: POST /auth/login
    API->>Auth: Validate credentials
    Auth->>Database: Check user
    Database-->>Auth: User data
    Auth-->>API: Generate JWT
    API-->>Client: Return token
    Client->>API: GET /projects (with token)
    API->>Auth: Validate token
    Auth-->>API: Valid
    API-->>Client: Return data
```

---

## Rate Limiting

### Default Limits
| Endpoint Type | Limit | Window | Headers |
|--------------|-------|---------|---------|
| Public Read | 100 | 1 hour | X-RateLimit-Limit |
| Search | 50 | 1 hour | X-RateLimit-Remaining |
| Write | 10 | 1 hour | X-RateLimit-Reset |
| Webhook | 100 | 1 hour | X-RateLimit-RetryAfter |

### Rate Limit Headers
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1703318400
X-RateLimit-RetryAfter: 3600
```

### Rate Limit Response
```json
{
  "error": "rate_limit_exceeded",
  "message": "API rate limit exceeded",
  "retry_after": 3600,
  "limit": 100,
  "window": "1h"
}
```

---

## Error Handling

### Error Response Format
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "Additional context"
    },
    "request_id": "req_abc123",
    "timestamp": "2025-11-23T12:00:00Z"
  }
}
```

### HTTP Status Codes
| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created |
| 204 | No Content | Request succeeded, no content |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Access denied |
| 404 | Not Found | Resource not found |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily unavailable |

### Error Codes
| Code | Description |
|------|-------------|
| `INVALID_REQUEST` | Request format invalid |
| `INVALID_PARAMETER` | Parameter validation failed |
| `RESOURCE_NOT_FOUND` | Requested resource doesn't exist |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `INTERNAL_ERROR` | Server error occurred |
| `SERVICE_UNAVAILABLE` | Service temporarily down |

---

## Endpoints

### Projects

#### GET /projects
Retrieve all projects with pagination.

**Query Parameters:**
| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| page | integer | No | Page number | 1 |
| limit | integer | No | Items per page (1-100) | 20 |
| category | string | No | Filter by category | - |
| sort | string | No | Sort field | created_at |
| order | string | No | Sort order (asc/desc) | desc |

**Response:**
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Kamakiri Exploit",
      "description": "MediaTek MT6765 preloader vulnerability",
      "category": "exploits",
      "link": "https://example.com",
      "author": "Researcher",
      "version": "1.0.0",
      "downloads": 15000,
      "created_at": "2024-06-15T10:00:00Z",
      "updated_at": "2025-11-23T12:00:00Z",
      "metadata": {
        "risk": "high",
        "status": "active"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 357,
    "pages": 18,
    "has_next": true,
    "has_prev": false
  }
}
```

#### GET /projects/{id}
Get a specific project by ID.

**Path Parameters:**
- `id` (string, required): Project UUID

**Response:**
```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Kamakiri Exploit",
    "description": "Detailed description...",
    "category": "exploits",
    "link": "https://example.com",
    "author": "Researcher",
    "version": "1.0.0",
    "downloads": 15000,
    "tags": ["jailbreak", "mediatek", "bootloader"],
    "requirements": ["Unlocked bootloader", "ADB access"],
    "changelog": [
      {
        "version": "1.0.0",
        "date": "2024-06-15",
        "changes": ["Initial release"]
      }
    ],
    "created_at": "2024-06-15T10:00:00Z",
    "updated_at": "2025-11-23T12:00:00Z"
  }
}
```

#### POST /projects
Create a new project (requires authentication).

**Request Body:**
```json
{
  "name": "New Project",
  "description": "Project description",
  "category": "tools",
  "link": "https://github.com/user/project",
  "author": "Developer",
  "version": "1.0.0",
  "tags": ["tool", "utility"],
  "metadata": {
    "platform": "Python",
    "license": "MIT"
  }
}
```

**Response:** `201 Created`
```json
{
  "data": {
    "id": "generated-uuid",
    "message": "Project created successfully"
  }
}
```

#### PUT /projects/{id}
Update an existing project.

#### DELETE /projects/{id}
Delete a project.

---

### Categories

#### GET /categories
Retrieve all categories.

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "exploits",
      "display_name": "Exploits & Jailbreaks",
      "description": "Bootloader unlocks and root methods",
      "icon": "🔓",
      "count": 25,
      "sort_order": 1
    },
    {
      "id": 2,
      "name": "mods",
      "display_name": "Mods & Customizations",
      "description": "Custom launchers and UI modifications",
      "icon": "🔧",
      "count": 45,
      "sort_order": 2
    }
  ]
}
```

#### GET /categories/{name}/projects
Get all projects in a specific category.

**Path Parameters:**
- `name` (string, required): Category name

**Query Parameters:**
- Same as `/projects` endpoint

---

### Search

#### GET /search
Search across all projects.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| q | string | Yes | Search query (min 2 chars) |
| category | string | No | Filter by category |
| author | string | No | Filter by author |
| tags | array | No | Filter by tags |
| limit | integer | No | Results limit (1-50) |

**Response:**
```json
{
  "data": [
    {
      "id": "project-id",
      "name": "Matching Project",
      "description": "Description with <mark>highlighted</mark> terms",
      "category": "tools",
      "relevance_score": 0.95,
      "matches": {
        "name": true,
        "description": true,
        "tags": ["matching-tag"]
      }
    }
  ],
  "meta": {
    "query": "search term",
    "total_results": 15,
    "search_time_ms": 23
  }
}
```

#### POST /search/advanced
Advanced search with filters.

**Request Body:**
```json
{
  "query": {
    "text": "exploit",
    "fields": ["name", "description", "tags"],
    "fuzzy": true,
    "boost": {
      "name": 2.0,
      "tags": 1.5
    }
  },
  "filters": {
    "category": ["exploits", "tools"],
    "date_range": {
      "from": "2024-01-01",
      "to": "2025-12-31"
    },
    "downloads": {
      "min": 1000
    }
  },
  "sort": {
    "field": "relevance",
    "order": "desc"
  },
  "pagination": {
    "page": 1,
    "limit": 20
  }
}
```

---

### Statistics

#### GET /statistics/overview
Get overall platform statistics.

**Response:**
```json
{
  "data": {
    "total_projects": 357,
    "total_categories": 7,
    "total_downloads": 523456,
    "active_users": 45000,
    "last_updated": "2025-11-23T12:00:00Z",
    "growth": {
      "projects_30d": 45,
      "downloads_30d": 25000,
      "users_30d": 3500
    },
    "popular_categories": [
      {
        "name": "exploits",
        "count": 25,
        "percentage": 7.0
      }
    ]
  }
}
```

#### GET /statistics/projects/{id}
Get statistics for a specific project.

**Response:**
```json
{
  "data": {
    "project_id": "project-uuid",
    "views": 15234,
    "downloads": 8500,
    "stars": 234,
    "forks": 45,
    "daily_stats": [
      {
        "date": "2025-11-23",
        "views": 234,
        "downloads": 45
      }
    ],
    "referrers": [
      {
        "source": "github.com",
        "count": 3456
      }
    ]
  }
}
```

#### GET /statistics/trends
Get trending projects and topics.

**Query Parameters:**
| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| period | string | Time period (day/week/month) | week |
| limit | integer | Number of results | 10 |

**Response:**
```json
{
  "data": {
    "trending_projects": [
      {
        "id": "project-id",
        "name": "Hot Project",
        "trend_score": 98.5,
        "growth_rate": 245.3,
        "period_downloads": 5000
      }
    ],
    "trending_topics": [
      {
        "topic": "lineageos",
        "mentions": 450,
        "growth": 125.5
      }
    ]
  }
}
```

---

### Community

#### GET /community/resources
Get community resources.

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Rabbitude Discord",
      "type": "discord",
      "url": "https://discord.gg/rabbitude",
      "members": 3000,
      "activity": "real-time",
      "description": "Main community Discord server"
    }
  ]
}
```

#### GET /community/contributors
Get top contributors.

**Response:**
```json
{
  "data": [
    {
      "username": "developer123",
      "avatar": "https://avatars.example.com/user.jpg",
      "contributions": 45,
      "projects": ["project1", "project2"],
      "github": "https://github.com/developer123",
      "rank": 1
    }
  ]
}
```

---

### Updates

#### GET /updates/feed
Get update feed.

**Query Parameters:**
| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| type | string | Update type (all/projects/security) | all |
| since | string | ISO date | - |
| limit | integer | Number of results | 20 |

**Response:**
```json
{
  "data": [
    {
      "id": "update-id",
      "type": "project_release",
      "title": "LineageOS 21 Released",
      "description": "New stable build available",
      "project_id": "lineageos-project-id",
      "timestamp": "2025-11-23T10:00:00Z",
      "metadata": {
        "version": "21.0",
        "download_url": "https://download.lineageos.org/"
      }
    },
    {
      "id": "update-id-2",
      "type": "security_advisory",
      "title": "Critical Vulnerability Patched",
      "description": "CVE-2025-XXXX has been patched",
      "severity": "critical",
      "timestamp": "2025-11-22T15:00:00Z"
    }
  ]
}
```

---

## Webhooks

### Webhook Registration
```json
POST /webhooks
{
  "url": "https://your-server.com/webhook",
  "events": ["project.created", "project.updated"],
  "secret": "webhook_secret_key"
}
```

### Webhook Events
| Event | Description | Payload |
|-------|-------------|---------|
| `project.created` | New project added | Project object |
| `project.updated` | Project updated | Project object + changes |
| `project.deleted` | Project removed | Project ID |
| `security.advisory` | Security alert | Advisory details |
| `statistics.milestone` | Milestone reached | Milestone data |

### Webhook Payload
```json
{
  "event": "project.created",
  "timestamp": "2025-11-23T12:00:00Z",
  "data": {
    "project": { /* project object */ }
  },
  "signature": "sha256=..."
}
```

### Webhook Security
Verify webhook signatures:
```javascript
const crypto = require('crypto');

function verifyWebhook(payload, signature, secret) {
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(JSON.stringify(payload));
    const expectedSignature = `sha256=${hmac.digest('hex')}`;
    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
    );
}
```

---

## WebSocket API

### Connection
```javascript
const ws = new WebSocket('wss://api.rabbit-r1-hub.com/v1/ws');

ws.onopen = () => {
    ws.send(JSON.stringify({
        type: 'subscribe',
        channels: ['projects', 'updates']
    }));
};
```

### Message Types
| Type | Direction | Description |
|------|-----------|-------------|
| `subscribe` | Client→Server | Subscribe to channels |
| `unsubscribe` | Client→Server | Unsubscribe from channels |
| `ping` | Client↔Server | Keep-alive |
| `pong` | Client↔Server | Keep-alive response |
| `project_update` | Server→Client | Project updated |
| `new_project` | Server→Client | New project added |
| `statistics` | Server→Client | Real-time statistics |

### Message Format
```json
{
  "type": "project_update",
  "channel": "projects",
  "data": {
    "project_id": "uuid",
    "changes": {
      "downloads": 15001,
      "version": "1.0.1"
    }
  },
  "timestamp": "2025-11-23T12:00:00Z"
}
```

---

## External APIs

### GitHub Integration
```javascript
// Fetch project from GitHub
GET /external/github/{owner}/{repo}

Response:
{
  "data": {
    "name": "repository-name",
    "description": "Repository description",
    "stars": 1234,
    "forks": 234,
    "language": "Python",
    "license": "MIT",
    "last_commit": "2025-11-23T10:00:00Z",
    "contributors": 45,
    "releases": [
      {
        "version": "v1.0.0",
        "date": "2025-11-20",
        "download_url": "https://github.com/..."
      }
    ]
  }
}
```

### GitLab Integration
```javascript
// Fetch project from GitLab
GET /external/gitlab/{id}
```

### Discord Integration
```javascript
// Get Discord server stats
GET /external/discord/{server_id}/stats

Response:
{
  "data": {
    "members": 3000,
    "online": 450,
    "channels": 25,
    "messages_today": 1234
  }
}
```

---

## Data Models

### Project Model
```typescript
interface Project {
  id: string;                    // UUID
  name: string;                  // Project name
  description: string;           // Full description
  category: Category;            // Category enum
  link: string;                  // External URL
  author: string;                // Author name
  version: string;               // Semantic version
  downloads: number;             // Download count
  tags: string[];                // Tags array
  requirements?: string[];       // Requirements
  changelog?: ChangelogEntry[];  // Version history
  metadata?: ProjectMetadata;    // Additional data
  created_at: string;            // ISO timestamp
  updated_at: string;            // ISO timestamp
}

interface ProjectMetadata {
  risk?: 'low' | 'medium' | 'high' | 'critical';
  status?: 'active' | 'beta' | 'deprecated' | 'patched';
  compatibility?: string;
  platform?: string;
  license?: string;
  difficulty?: 'easy' | 'medium' | 'advanced' | 'expert';
}

interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}
```

### Category Enum
```typescript
enum Category {
  EXPLOITS = 'exploits',
  MODS = 'mods',
  ROMS = 'roms',
  TOOLS = 'tools',
  HARDWARE = 'hardware',
  RESEARCH = 'research',
  COMMUNITY = 'community'
}
```

### Pagination Model
```typescript
interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}
```

### Error Model
```typescript
interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    request_id: string;
    timestamp: string;
  };
}
```

---

## Examples

### cURL Examples

#### Get all exploits
```bash
curl -X GET "https://api.rabbit-r1-hub.com/v1/projects?category=exploits&limit=10" \
  -H "Accept: application/json"
```

#### Search for projects
```bash
curl -X GET "https://api.rabbit-r1-hub.com/v1/search?q=lineageos" \
  -H "Accept: application/json"
```

#### Create a project
```bash
curl -X POST "https://api.rabbit-r1-hub.com/v1/projects" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "New Tool",
    "description": "A new tool for R1",
    "category": "tools",
    "link": "https://github.com/user/tool"
  }'
```

### JavaScript Examples

#### Fetch with pagination
```javascript
async function fetchProjects(page = 1, limit = 20) {
  const response = await fetch(
    `https://api.rabbit-r1-hub.com/v1/projects?page=${page}&limit=${limit}`
  );
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data = await response.json();
  return data;
}

// Usage
fetchProjects(1, 50)
  .then(data => {
    console.log(`Found ${data.pagination.total} projects`);
    data.data.forEach(project => {
      console.log(`- ${project.name}: ${project.description}`);
    });
  })
  .catch(error => console.error('Error:', error));
```

#### Search with advanced filters
```javascript
async function advancedSearch(query, filters = {}) {
  const response = await fetch(
    'https://api.rabbit-r1-hub.com/v1/search/advanced',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: {
          text: query,
          fuzzy: true
        },
        filters: filters,
        pagination: {
          limit: 20
        }
      })
    }
  );
  
  return response.json();
}

// Usage
advancedSearch('exploit', {
  category: ['exploits', 'tools'],
  downloads: { min: 1000 }
}).then(results => {
  console.log(`Found ${results.meta.total_results} results`);
});
```

#### WebSocket subscription
```javascript
class R1HubWebSocket {
  constructor() {
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }
  
  connect() {
    this.ws = new WebSocket('wss://api.rabbit-r1-hub.com/v1/ws');
    
    this.ws.onopen = () => {
      console.log('Connected to R1 Hub WebSocket');
      this.reconnectAttempts = 0;
      this.subscribe(['projects', 'updates']);
    };
    
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };
    
    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    this.ws.onclose = () => {
      console.log('WebSocket connection closed');
      this.reconnect();
    };
  }
  
  subscribe(channels) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'subscribe',
        channels: channels
      }));
    }
  }
  
  handleMessage(message) {
    switch(message.type) {
      case 'project_update':
        console.log('Project updated:', message.data);
        break;
      case 'new_project':
        console.log('New project added:', message.data);
        break;
      case 'statistics':
        console.log('Statistics update:', message.data);
        break;
    }
  }
  
  reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      console.log(`Reconnecting in ${delay}ms...`);
      setTimeout(() => this.connect(), delay);
    }
  }
}

// Usage
const r1Hub = new R1HubWebSocket();
r1Hub.connect();
```

### Python Examples

```python
import requests
import json
from typing import Optional, Dict, List

class R1HubAPI:
    def __init__(self, base_url: str = "https://api.rabbit-r1-hub.com/v1"):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'Accept': 'application/json',
            'User-Agent': 'R1Hub-Python-Client/1.0'
        })
    
    def get_projects(self, 
                     category: Optional[str] = None,
                     page: int = 1,
                     limit: int = 20) -> Dict:
        """Fetch projects with optional filtering"""
        params = {
            'page': page,
            'limit': limit
        }
        
        if category:
            params['category'] = category
        
        response = self.session.get(f"{self.base_url}/projects", params=params)
        response.raise_for_status()
        return response.json()
    
    def search(self, query: str, **kwargs) -> Dict:
        """Search for projects"""
        params = {'q': query, **kwargs}
        response = self.session.get(f"{self.base_url}/search", params=params)
        response.raise_for_status()
        return response.json()
    
    def get_project(self, project_id: str) -> Dict:
        """Get a specific project by ID"""
        response = self.session.get(f"{self.base_url}/projects/{project_id}")
        response.raise_for_status()
        return response.json()
    
    def get_statistics(self) -> Dict:
        """Get platform statistics"""
        response = self.session.get(f"{self.base_url}/statistics/overview")
        response.raise_for_status()
        return response.json()

# Usage
client = R1HubAPI()

# Get all exploits
exploits = client.get_projects(category='exploits')
print(f"Found {exploits['pagination']['total']} exploits")

# Search for projects
results = client.search('lineageos')
for project in results['data']:
    print(f"- {project['name']}: {project['description']}")

# Get statistics
stats = client.get_statistics()
print(f"Total projects: {stats['data']['total_projects']}")
```

---

## API Versioning

The API uses URL versioning. The current version is `v1`.

### Version History
| Version | Status | End of Life | Notes |
|---------|--------|-------------|-------|
| v1 | Current | - | Current stable version |
| v2 | Planning | - | In development |

### Deprecation Policy
- Deprecated endpoints will be marked with `X-Deprecated` header
- Minimum 6 months notice before endpoint removal
- Migration guides provided for breaking changes

---

## Support

For API support and questions:
- GitHub Issues: [https://github.com/yourusername/rabbit-r1-hub/issues](https://github.com/yourusername/rabbit-r1-hub/issues)
- Email: api@rabbit-r1-hub.com
- Discord: [#api-support](https://discord.gg/rabbitude)

---

**Last Updated:** November 23, 2025  
**API Version:** 1.0.0  
**Documentation Version:** 2.3.0