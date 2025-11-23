# 🧪 Testing Documentation

## Overview

This document outlines the testing framework and procedures for the Rabbit R1 Hub platform. The testing suite includes static site validation, security audits, performance testing, and disaster recovery validation.

## Available Test Scripts

### 1. Static Site Validation (`scripts/test-static-site.js`)

Comprehensive validation of the static site structure and functionality.

**Usage:**
```bash
npm test
# or
node scripts/test-static-site.js
```

**Test Coverage:**
- **File Structure Validation**: Verifies all required files and directories exist
- **HTML Syntax**: Validates HTML structure and required elements
- **JavaScript Syntax**: Checks JS syntax and error handling
- **CSS Syntax**: Validates CSS and responsive design
- **Security Headers**: Confirms CSP and security headers are present
- **Performance Optimizations**: Checks for image optimization, minification
- **Documentation**: Ensures all required documentation exists

**Expected Output:**
```
🧪 Running Static Site Validation Tests...

✅ File Structure: PASSED (15/15)
✅ HTML Syntax: PASSED (5/5)
✅ JavaScript Syntax: PASSED (4/4)
✅ CSS Syntax: PASSED (3/3)
✅ Security Headers: PASSED (6/6)
✅ Performance Optimizations: PASSED (4/4)
✅ Documentation: PASSED (4/4)

🎉 All tests passed! (41/41)
```

### 2. Security Audit (`scripts/security-audit.js`)

Validates security implementation and compliance.

**Usage:**
```bash
npm run security:audit
# or
node scripts/security-audit.js
```

**Security Checks:**
- **CSRF Protection**: Validates token generation and validation
- **Session Management**: Checks session timeout and security
- **Input Validation**: Tests XSS prevention and sanitization
- **Authentication**: Verifies role-based access control
- **Security Headers**: Confirms CSP, X-Frame-Options, etc.
- **Dependency Security**: Scans for known vulnerabilities

### 3. Performance Testing (`scripts/performance-test.js`)

Performance benchmarking and load testing framework.

**Usage:**
```bash
npm run performance:test
# or
node scripts/performance-test.js
```

**Performance Metrics:**
- **Page Load Time**: Target < 2 seconds
- **First Contentful Paint**: Target < 1 second
- **Largest Contentful Paint**: Target < 2.5 seconds
- **Cumulative Layout Shift**: Target < 0.1
- **First Input Delay**: Target < 100ms

**Current Status**: Placeholder implementation - framework established for future comprehensive performance testing.

### 4. Disaster Recovery Testing (`scripts/disaster-recovery-test.js`)

Validates backup and recovery procedures.

**Usage:**
```bash
npm run disaster:recovery:test
# or
node scripts/disaster-recovery-test.js
```

**Recovery Tests:**
- **Backup Creation**: Validates automated backup procedures
- **Data Restoration**: Tests backup restoration process
- **Service Recovery**: Verifies service startup after restoration
- **Data Integrity**: Confirms data consistency after recovery

**Current Status**: Placeholder implementation - framework established for future disaster recovery testing.
- **Test Execution Time**: < 30 minutes for full test suite
- **Regression Detection**: 95% of regressions caught in automated tests
- **Performance Benchmarks**: All performance tests meet SLA requirements

## Test Pyramid

```
    /\
   /  \     E2E Tests (5%)
  /____\    - Critical user workflows
 /      \   - Cross-browser compatibility
/        \  - Integration scenarios
----------
   /\
  /  \     Integration Tests (15%)
 /____\    - API testing
/      \   - Database integration
/        \  - External service integration
----------
   /\
  /  \     Unit Tests (80%)
 /____\    - Function testing
/      \   - Component testing
/        \  - Utility function testing
```

### Test Distribution
- **Unit Tests**: 80% - Fast, isolated, comprehensive
- **Integration Tests**: 15% - Component interactions, API testing
- **End-to-End Tests**: 5% - Critical user journeys, cross-browser

## Testing Types

### 1. Unit Testing

#### Framework Setup
```javascript
// tests/setup/jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: [
    '**/__tests__/**/*.+(ts|tsx|js)',
    '**/*.(test|spec).+(ts|tsx|js)'
  ],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest'
  },
  collectCoverageFrom: [
    'src/**/*.{js,ts}',
    '!src/**/*.d.ts',
    '!src/index.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    }
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup/jest.setup.js'],
  testTimeout: 10000
};
```

#### Unit Test Examples
```javascript
// tests/unit/search/SearchEngine.test.js
describe('SearchEngine', () => {
  let searchEngine;
  let mockProjects;
  
  beforeEach(() => {
    mockProjects = [
      { id: 1, name: 'R1 Exploit', category: 'exploits', description: 'Test exploit' },
      { id: 2, name: 'R1 Mod', category: 'mods', description: 'Test mod' }
    ];
    
    searchEngine = new SearchEngine();
    searchEngine.initializeIndex(mockProjects);
  });
  
  describe('search', () => {
    it('should return relevant results for query', () => {
      const results = searchEngine.search('exploit');
      
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe(1);
      expect(results[0].score).toBeDefined();
    });
    
    it('should handle empty queries', () => {
      const results = searchEngine.search('');
      
      expect(results).toHaveLength(2);
    });
    
    it('should filter by category', () => {
      const results = searchEngine.search('test', { category: 'mods' });
      
      expect(results).toHaveLength(1);
      expect(results[0].category).toBe('mods');
    });
    
    it('should handle typos gracefully', () => {
      const results = searchEngine.search('expolt');
      
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe(1);
    });
  });
  
  describe('performance', () => {
    it('should complete search within 50ms', () => {
      const start = performance.now();
      searchEngine.search('test');
      const end = performance.now();
      
      expect(end - start).toBeLessThan(50);
    });
  });
});
```

#### Test Utilities
```javascript
// tests/utils/testHelpers.js
export class TestHelpers {
  static createMockProject(overrides = {}) {
    return {
      id: Math.random(),
      name: 'Test Project',
      description: 'Test Description',
      category: 'exploits',
      link: 'https://example.com',
      author: 'Test Author',
      version: '1.0.0',
      downloads: 0,
      rating: 0,
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides
    };
  }
  
  static createMockUser(overrides = {}) {
    return {
      id: Math.random(),
      username: 'testuser',
      email: 'test@example.com',
      role: 'user',
      permissions: ['read'],
      ...overrides
    };
  }
  
  static async waitFor(condition, timeout = 5000) {
    const start = Date.now();
    
    while (Date.now() - start < timeout) {
      if (await condition()) {
        return true;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    throw new Error(`Condition not met within ${timeout}ms`);
  }
  
  static mockFetch(response, options = {}) {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(response),
      status: 200,
      ...options
    });
  }
}
```

### 2. Integration Testing

#### API Integration Tests
```javascript
// tests/integration/api/projects.test.js
describe('Projects API Integration', () => {
  let app;
  let server;
  
  beforeAll(async () => {
    app = require('../../../src/app');
    server = app.listen(0);
  });
  
  afterAll(async () => {
    await server.close();
  });
  
  beforeEach(async () => {
    await setupTestDatabase();
  });
  
  afterEach(async () => {
    await cleanupTestDatabase();
  });
  
  describe('GET /api/projects', () => {
    it('should return list of projects', async () => {
      const response = await request(app)
        .get('/api/projects')
        .expect(200);
      
      expect(response.body).toHaveProperty('projects');
      expect(response.body.projects).toBeInstanceOf(Array);
      expect(response.body.projects.length).toBeGreaterThan(0);
    });
    
    it('should filter projects by category', async () => {
      const response = await request(app)
        .get('/api/projects?category=exploits')
        .expect(200);
      
      response.body.projects.forEach(project => {
        expect(project.category).toBe('exploits');
      });
    });
    
    it('should paginate results', async () => {
      const response = await request(app)
        .get('/api/projects?page=1&limit=10')
        .expect(200);
      
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(10);
    });
  });
  
  describe('POST /api/projects', () => {
    it('should create new project', async () => {
      const projectData = {
        name: 'Test Project',
        description: 'Test Description',
        category: 'mods',
        link: 'https://example.com',
        author: 'Test Author'
      };
      
      const response = await request(app)
        .post('/api/projects')
        .send(projectData)
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(projectData.name);
    });
    
    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/projects')
        .send({})
        .expect(400);
      
      expect(response.body).toHaveProperty('errors');
      expect(response.body.errors).toContain('Name is required');
    });
  });
});
```

#### Database Integration Tests
```javascript
// tests/integration/database/projects.test.js
describe('Projects Database Integration', () => {
  let db;
  
  beforeAll(async () => {
    db = await createTestDatabase();
  });
  
  afterAll(async () => {
    await db.close();
  });
  
  beforeEach(async () => {
    await db.clear();
  });
  
  describe('Project CRUD Operations', () => {
    it('should create project with valid data', async () => {
      const project = await db.projects.create({
        name: 'Test Project',
        category: 'exploits',
        link: 'https://example.com'
      });
      
      expect(project.id).toBeDefined();
      expect(project.createdAt).toBeDefined();
    });
    
    it('should enforce foreign key constraints', async () => {
      await expect(
        db.projects.create({
          name: 'Test Project',
          category: 'invalid-category',
          link: 'https://example.com'
        })
      ).rejects.toThrow('foreign key constraint');
    });
    
    it('should handle concurrent writes safely', async () => {
      const promises = Array.from({ length: 10 }, (_, i) =>
        db.projects.create({
          name: `Project ${i}`,
          category: 'mods',
          link: `https://example${i}.com`
        })
      );
      
      const results = await Promise.all(promises);
      
      expect(results).toHaveLength(10);
      expect(new Set(results.map(r => r.name))).toHaveLength(10);
    });
  });
  
  describe('Search Performance', () => {
    it('should execute search queries within performance thresholds', async () => {
      // Insert test data
      await insertTestProjects(db, 1000);
      
      const start = performance.now();
      const results = await db.projects.search('test');
      const end = performance.now();
      
      expect(end - start).toBeLessThan(100);
      expect(results.length).toBeGreaterThan(0);
    });
  });
});
```

### 3. End-to-End Testing

#### Cypress Configuration
```javascript
// tests/e2e/cypress.config.js
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    supportFile: 'tests/e2e/support/e2e.js',
    specPattern: 'tests/e2e/integration/**/*.cy.{js,jsx,ts,tsx}',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    retries: {
      runMode: 2,
      openMode: 0
    },
    env: {
      username: 'testuser',
      password: 'testpass'
    }
  }
});
```

#### E2E Test Examples
```javascript
// tests/e2e/integration/user-workflows.cy.js
describe('User Workflows', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.viewport(1280, 720);
  });
  
  describe('Project Discovery Workflow', () => {
    it('should allow users to browse and search projects', () => {
      // Navigate to projects
      cy.get('[data-testid="projects-link"]').click();
      cy.url().should('include', '/projects');
      
      // Verify projects are loaded
      cy.get('[data-testid="project-card"]').should('have.length.greaterThan', 0);
      
      // Search for specific project
      cy.get('[data-testid="search-input"]').type('exploit');
      cy.get('[data-testid="search-button"]').click();
      
      // Verify search results
      cy.get('[data-testid="project-card"]').each(($card) => {
        cy.wrap($card).should('contain.text', 'exploit');
      });
      
      // Filter by category
      cy.get('[data-testid="category-filter"]').select('exploits');
      cy.get('[data-testid="apply-filter"]').click();
      
      // Verify filter applied
      cy.get('[data-testid="project-card"]').each(($card) => {
        cy.wrap($card).find('[data-testid="project-category"]').should('contain.text', 'exploits');
      });
    });
    
    it('should handle project detail viewing', () => {
      // Navigate to first project
      cy.get('[data-testid="project-card"]').first().click();
      
      // Verify project details page
      cy.url().should('match', /\/projects\/\d+/);
      cy.get('[data-testid="project-title"]').should('be.visible');
      cy.get('[data-testid="project-description"]').should('be.visible');
      cy.get('[data-testid="project-link"]').should('have.attr', 'href');
      
      // Test external link
      cy.get('[data-testid="project-link"]').invoke('attr', 'href').should('match', /^https?:\/\//);
    });
  });
  
  describe('Responsive Design Workflow', () => {
    const viewports = [
      { width: 375, height: 667, name: 'mobile' },
      { width: 768, height: 1024, name: 'tablet' },
      { width: 1280, height: 720, name: 'desktop' }
    ];
    
    viewports.forEach(({ width, height, name }) => {
      it(`should work correctly on ${name} (${width}x${height})`, () => {
        cy.viewport(width, height);
        cy.visit('/');
        
        // Test navigation
        cy.get('[data-testid="nav-menu"]').should('be.visible');
        
        // Test search functionality
        if (width < 768) {
          cy.get('[data-testid="mobile-search-toggle"]').click();
        }
        cy.get('[data-testid="search-input"]').should('be.visible');
        cy.get('[data-testid="search-input"]').type('test');
        cy.get('[data-testid="search-button"]').click();
        
        // Verify results are displayed correctly
        cy.get('[data-testid="search-results"]').should('be.visible');
      });
    });
  });
  
  describe('Performance Workflow', () => {
    it('should load pages within performance thresholds', () => {
      cy.visit('/');
      
      // Measure page load time
      cy.window().then((win) => {
        const loadTime = win.performance.timing.loadEventEnd - win.performance.timing.navigationStart;
        expect(loadTime).to.be.lessThan(2000);
      });
      
      // Test search performance
      cy.get('[data-testid="search-input"]').type('test');
      cy.get('[data-testid="search-button"]').click();
      
      cy.get('[data-testid="search-results"]').should('be.visible');
      cy.window().then((win) => {
        const searchTime = win.performance.now();
        expect(searchTime).to.be.lessThan(1000);
      });
    });
  });
});
```

## Test Environment Strategy

### Environment Configuration
```yaml
# environments/test.yml
apiVersion: v1
kind: ConfigMap
metadata:
  name: test-config
  namespace: test
data:
  NODE_ENV: "test"
  DATABASE_URL: "postgresql://test:test@postgres-test:5432/rabbit_r1_test"
  REDIS_URL: "redis://redis-test:6379"
  API_RATE_LIMIT: "1000"
  LOG_LEVEL: "debug"
  ENABLE_MOCKS: "true"
---
apiVersion: v1
kind: Secret
metadata:
  name: test-secrets
  namespace: test
type: Opaque
data:
  JWT_SECRET: dGVzdC1qd3Qtc2VjcmV0  # base64 encoded
  GITHUB_TOKEN: dGVzdC1naXRodWItdG9rZW4  # base64 encoded
```

### Test Data Management
```javascript
// tests/fixtures/dataFactory.js
export class TestDataFactory {
  static async createTestDatabase() {
    const db = new TestDatabase();
    await db.initialize();
    return db;
  }
  
  static async seedTestData(db) {
    // Create test categories
    await db.categories.createMany([
      { name: 'exploits', displayName: 'Exploits' },
      { name: 'mods', displayName: 'Mods' },
      { name: 'tools', displayName: 'Tools' }
    ]);
    
    // Create test projects
    await db.projects.createMany([
      {
        name: 'Test Exploit 1',
        description: 'A test exploit',
        category: 'exploits',
        link: 'https://example.com/exploit1',
        author: 'Test Author',
        version: '1.0.0'
      },
      {
        name: 'Test Mod 1',
        description: 'A test mod',
        category: 'mods',
        link: 'https://example.com/mod1',
        author: 'Test Author',
        version: '1.0.0'
      }
    ]);
    
    // Create test users
    await db.users.createMany([
      {
        username: 'testuser',
        email: 'test@example.com',
        role: 'user',
        passwordHash: await hashPassword('testpass')
      },
      {
        username: 'admin',
        email: 'admin@example.com',
        role: 'admin',
        passwordHash: await hashPassword('adminpass')
      }
    ]);
  }
  
  static async cleanupTestData(db) {
    await db.projects.clear();
    await db.categories.clear();
    await db.users.clear();
  }
}
```

## Test Automation

### CI/CD Pipeline Integration
```yaml
# .github/.workflows/test.yml
name: 🧪 Test Suite

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  unit-tests:
    name: Unit Tests
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [18.x, 20.x]
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run linting
      run: npm run lint
      
    - name: Run unit tests
      run: npm run test:unit -- --coverage
      
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage/lcov.info
        
  integration-tests:
    name: Integration Tests
    runs-on: ubuntu-latest
    needs: unit-tests
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test
          POSTGRES_USER: test
          POSTGRES_DB: rabbit_r1_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
          
      redis:
        image: redis:7-alpine
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20.x'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run database migrations
      run: npm run db:migrate:test
      
    - name: Run integration tests
      run: npm run test:integration
      env:
        DATABASE_URL: postgresql://test:test@localhost:5432/rabbit_r1_test
        REDIS_URL: redis://localhost:6379
        
  e2e-tests:
    name: End-to-End Tests
    runs-on: ubuntu-latest
    needs: integration-tests
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20.x'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Start application
      run: npm run start:test &
      env:
        NODE_ENV: test
        
    - name: Wait for application
      run: npx wait-on http://localhost:3000/health
      
    - name: Run E2E tests
      run: npm run test:e2e
      
    - name: Upload screenshots
      uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: cypress-screenshots
        path: cypress/screenshots
        
    - name: Upload videos
      uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: cypress-videos
        path: cypress/videos
```

### Test Scripts
```json
{
  "scripts": {
    "test": "npm run test:unit && npm run test:integration",
    "test:unit": "jest --config tests/setup/jest.config.js --coverage",
    "test:integration": "jest --config tests/setup/integration.config.js",
    "test:e2e": "cypress run",
    "test:e2e:open": "cypress open",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:performance": "node tests/performance/run-tests.js",
    "test:security": "npm run test:unit && npm run test:integration && npm run test:e2e && npm audit",
    "lint": "eslint src/ tests/",
    "lint:fix": "eslint src/ tests/ --fix"
  }
}
```

## Performance Testing

### Load Testing Configuration
```javascript
// tests/performance/load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '2m', target: 100 }, // Ramp up to 100 users
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 200 }, // Ramp up to 200 users
    { duration: '5m', target: 200 }, // Stay at 200 users
    { duration: '2m', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.01'],   // Error rate under 1%
    errors: ['rate<0.01'],            // Custom error rate under 1%
  },
};

export default function () {
  const response = http.get('https://rabbit-r1-hub.com/api/projects');
  
  const success = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
    'response body contains projects': (r) => r.json().projects.length > 0,
  });
  
  errorRate.add(!success);
  sleep(1);
}

export function handleSummary(data) {
  return {
    'performance-summary.json': JSON.stringify(data, null, 2),
  };
}
```

### Stress Testing
```javascript
// tests/performance/stress-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '1m', target: 200 },
    { duration: '1m', target: 300 },
    { duration: '1m', target: 400 },
    { duration: '5m', target: 400 }, // Stress test at 400 users
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'], // More lenient during stress
    http_req_failed: ['rate<0.05'],    // Allow higher error rate
    errors: ['rate<0.05'],
  },
};

export default function () {
  const scenarios = [
    { weight: 60, url: 'https://rabbit-r1-hub.com/api/projects' },
    { weight: 30, url: 'https://rabbit-r1-hub.com/api/search?query=test' },
    { weight: 10, url: 'https://rabbit-r1-hub.com/api/projects/1' },
  ];
  
  const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
  const response = http.get(scenario.url);
  
  const success = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 1000ms': (r) => r.timings.duration < 1000,
  });
  
  errorRate.add(!success);
  sleep(Math.random() * 2);
}
```

## Security Testing

### Security Test Suite
```javascript
// tests/security/security.test.js
describe('Security Tests', () => {
  let app;
  
  beforeAll(async () => {
    app = require('../../src/app');
  });
  
  describe('Input Validation', () => {
    it('should prevent SQL injection', async () => {
      const maliciousInput = "'; DROP TABLE projects; --";
      
      const response = await request(app)
        .get('/api/search')
        .query({ q: maliciousInput })
        .expect(400);
      
      expect(response.body.errors).toContain('Invalid search query');
    });
    
    it('should prevent XSS attacks', async () => {
      const xssPayload = '<script>alert("xss")</script>';
      
      const response = await request(app)
        .post('/api/projects')
        .send({ name: xssPayload })
        .expect(400);
      
      expect(response.body.errors).toContain('Invalid characters in name');
    });
    
    it('should enforce rate limiting', async () => {
      const requests = Array.from({ length: 100 }, () =>
        request(app).get('/api/projects')
      );
      
      const responses = await Promise.all(requests);
      
      // Some requests should be rate limited
      const rateLimited = responses.filter(r => r.status === 429);
      expect(rateLimited.length).toBeGreaterThan(0);
    });
  });
  
  describe('Authentication Security', () => {
    it('should reject invalid JWT tokens', async () => {
      const response = await request(app)
        .get('/api/admin/projects')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
      
      expect(response.body.error).toContain('Invalid token');
    });
    
    it('should enforce session timeout', async () => {
      const expiredToken = jwt.sign({ userId: 1 }, process.env.JWT_SECRET, { expiresIn: '-1h' });
      
      const response = await request(app)
        .get('/api/protected')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
      
      expect(response.body.error).toContain('Token expired');
    });
  });
});
```

## Quality Gates

### Pre-commit Hooks
```json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "pre-push": "npm run test:unit"
    }
  },
  "lint-staged": {
    "src/**/*.{js,ts}": [
      "eslint --fix",
      "jest --findRelatedTests --coverage"
    ],
    "src/**/*.{css,scss}": [
      "stylelint --fix"
    ]
  }
}
```

### Quality Metrics
```javascript
// tests/quality/metrics.js
export class QualityMetrics {
  static async calculateQualityMetrics() {
    const metrics = {
      codeCoverage: await this.getCoverageReport(),
      complexity: await this.calculateComplexity(),
      duplication: await this.findDuplication(),
      maintainability: await this.calculateMaintainabilityIndex(),
      security: await this.runSecurityScan(),
      performance: await this.runPerformanceTests()
    };
    
    return {
      overall: this.calculateOverallScore(metrics),
      details: metrics
    };
  }
  
  static calculateOverallScore(metrics) {
    const weights = {
      codeCoverage: 0.25,
      complexity: 0.20,
      duplication: 0.15,
      maintainability: 0.20,
      security: 0.10,
      performance: 0.10
    };
    
    return Object.entries(metrics).reduce((score, [key, value]) => {
      return score + (value.score * weights[key]);
    }, 0);
  }
}
```

## Test Reporting

### Test Report Generation
```javascript
// tests/reporting/generateReport.js
export class TestReporter {
  static async generateTestReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: await this.generateSummary(),
      unitTests: await this.getUnitTestResults(),
      integrationTests: await this.getIntegrationTestResults(),
      e2eTests: await this.getE2ETestResults(),
      performanceTests: await this.getPerformanceTestResults(),
      coverage: await this.getCoverageReport(),
      quality: await this.getQualityMetrics()
    };
    
    await this.saveReport(report);
    await this.sendSlackNotification(report);
    
    return report;
  }
  
  static async generateSummary() {
    return {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      coverage: 0,
      duration: 0,
      qualityScore: 0
    };
  }
}
```

---

**Document Version**: 1.0.0  
**Last Updated**: November 23, 2025  
**Next Review**: February 23, 2026
