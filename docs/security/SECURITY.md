# 🔒 Security Documentation

## Overview

This document outlines the security implementation for the Rabbit R1 Hub platform, including the actual security controls, authentication system, and protection mechanisms implemented in `js/security.js`.

## Table of Contents
- [Security Implementation](#security-implementation)
- [CSRF Protection](#csrf-protection)
- [Authentication & Session Management](#authentication--session-management)
- [Input Validation](#input-validation)
- [Environment Security](#environment-security)
- [Security Headers](#security-headers)
- [Security Monitoring](#security-monitoring)
- [Security Configuration](#security-configuration)
- [Security Testing](#security-testing)

## Security Implementation

The security system is implemented in `js/security.js` through the `SecurityManager` class, which provides comprehensive client-side security controls.

### Core Security Features
- **CSRF Protection**: Automatic token generation and validation
- **Session Management**: Secure session handling with timeout
- **Input Validation**: XSS prevention and sanitization
- **Environment Security**: Protocol and CSP validation
- **Security Headers**: Automatic header injection
- **Security Monitoring**: Event logging and alerting

## CSRF Protection

### Implementation Details
The CSRF protection system automatically generates and validates tokens for all form submissions:

```javascript
// CSRF token generation (32-byte random hex)
generateCSRFToken() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}
```

### Token Validation
- Tokens are automatically injected into all forms as hidden inputs
- Form submissions are validated against the stored CSRF token
- Mismatched tokens trigger security events and prevent submission

## Authentication & Session Management

### Session Configuration
```javascript
securityConfig: {
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    sessionTimeout: 30 * 60 * 1000, // 30 minutes
    allowedOrigins: ['https://rabbit-r1-hub.com', 'https://www.rabbit-r1-hub.com']
}
```

### Session Features
- **Secure Storage**: Sessions stored in localStorage with validation
- **Automatic Timeout**: Sessions expire after 30 minutes of inactivity
- **Origin Validation**: Only allowed origins can establish sessions
- **Role-Based Access**: User roles (anonymous, user, admin) with permissions

### Authentication Methods
```javascript
// Check user role
if (window.securityManager.hasRole('admin')) {
    // Admin functionality
}

// Validate session
window.securityManager.validateSession(sessionData);
```

## Input Validation

### XSS Prevention
The security system includes comprehensive input validation to prevent XSS attacks:

```javascript
// Input sanitization
sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    
    // Remove potentially dangerous characters
    return input
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

// Input validation
validateInput(input, type) {
    if (!input) return false;
    
    switch (type) {
        case 'email':
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input);
        case 'username':
            return /^[a-zA-Z0-9_]{3,20}$/.test(input);
        default:
            return this.sanitizeInput(input) === input;
    }
}
```

### Validation Features
- **Automatic Sanitization**: All user inputs are sanitized
- **Type Validation**: Input type-specific validation rules
- **Length Limits**: Maximum input length enforcement
- **Pattern Matching**: Regex-based validation for structured data

## Environment Security

### Security Validation
The system validates the security environment on initialization:

```javascript
validateEnvironment() {
    // Check for secure context
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
        this.logSecurityEvent('INSECURE_PROTOCOL', { url: location.href });
    }

    // Validate Content Security Policy
    if (!document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
        this.logSecurityEvent('MISSING_CSP', { url: location.href });
    }
}
```

### Environment Features
- **HTTPS Enforcement**: Warns if not served over HTTPS in production
- **CSP Validation**: Checks for Content Security Policy presence
- **Console Protection**: Limits console access in production environments

## Security Headers

### Implemented Headers
The security system ensures proper security headers are configured:

- **Content Security Policy**: Prevents XSS and code injection
- **X-Frame-Options**: Prevents clickjacking attacks
- **X-Content-Type-Options**: Prevents MIME-type sniffing
- **X-XSS-Protection**: Enables browser XSS protection
- **Referrer-Policy**: Controls referrer information leakage

## Security Monitoring

### Event Logging
All security events are logged with detailed context:

```javascript
logSecurityEvent(eventType, details) {
    const event = {
        type: eventType,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: location.href,
        details: details
    };
    
    // Log to monitoring system
    if (window.monitoringManager) {
        window.monitoringManager.trackSecurityEvent(event);
    }
    
    console.warn('🔒 Security Event:', event);
}
```

### Monitored Events
- **CSRF_TOKEN_MISMATCH**: Invalid CSRF token attempts
- **INSECURE_PROTOCOL**: Non-HTTPS access in production
- **MISSING_CSP**: Absence of Content Security Policy
- **INVALID_SESSION**: Corrupted or expired sessions
- **RATE_LIMIT_EXCEEDED**: Too many requests from client

## Security Testing

### Automated Security Tests
Run security validation tests:

```bash
npm run security:audit
```

### Test Coverage
- CSRF token generation and validation
- Session management and timeout
- Input sanitization and validation
- Environment security validation
- Security header configuration
- Security event logging

### Manual Security Testing
1. Test form submissions with invalid CSRF tokens
2. Verify session timeout after 30 minutes
3. Test input validation with XSS payloads
4. Check security headers in browser dev tools
5. Verify HTTPS enforcement in production

#### External Threats
- **Script Kiddies**: Automated attacks, vulnerability scanning
- **Hacktivists**: Politically motivated attacks, defacement
- **Cybercriminals**: Financially motivated attacks, data theft
- **Advanced Persistent Threats (APT)**: State-sponsored, sophisticated attacks
- **Competitors**: Corporate espionage, intellectual property theft

#### Internal Threats
- **Malicious Insiders**: Disgruntled employees, data exfiltration
- **Accidental Insiders**: Unintentional security breaches, human error
- **Compromised Insiders**: Credential theft, account takeover

### Attack Vectors

#### Web Application Attacks
- **SQL Injection**: Database manipulation through input fields
- **Cross-Site Scripting (XSS)**: Malicious script injection
- **Cross-Site Request Forgery (CSRF)**: Unauthorized actions on behalf of users
- **File Upload Vulnerabilities**: Malicious file execution
- **Authentication Bypass**: Weak authentication mechanisms

#### Infrastructure Attacks
- **Denial of Service (DoS/DDoS)**: Service availability disruption
- **Man-in-the-Middle (MITM)**: Network traffic interception
- **DNS Attacks**: Domain hijacking, cache poisoning
- **Container Escape**: Breaking out of container isolation

#### Data Attacks
- **Data Exfiltration**: Unauthorized data extraction
- **Ransomware**: Data encryption extortion
- **Data Manipulation**: Unauthorized data modification
- **Privacy Violations**: Personal data exposure

### Risk Assessment Matrix

| Threat | Likelihood | Impact | Risk Level | Mitigation |
|--------|------------|--------|------------|------------|
| SQL Injection | Medium | High | High | Input validation, parameterized queries |
| XSS | High | Medium | High | CSP, input sanitization, output encoding |
| DDoS | High | Medium | High | Rate limiting, CDN, WAF |
| Data Breach | Medium | High | High | Encryption, access controls, monitoring |
| Insider Threat | Low | High | Medium | Background checks, principle of least privilege |
| Supply Chain | Low | High | Medium | Vendor assessment, code signing |

## Security Controls

### Preventive Controls

#### Access Control
```yaml
# RBAC Configuration
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: production
  name: rabbit-r1-hub-operator
rules:
- apiGroups: [""]
  resources: ["pods", "services", "configmaps"]
  verbs: ["get", "list", "watch"]
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "watch", "update", "patch"]
```

#### Network Security
```yaml
# Network Policy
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

#### Web Application Firewall
```nginx
# ModSecurity Rules
SecRuleEngine On
SecRequestBodyAccess On
SecResponseBodyAccess Off

# SQL Injection Protection
SecRule ARGS "@detectSQLi" \
    "id:1001,\
    phase:2,\
    block,\
    msg:'SQL Injection Attack Detected',\
    tag:'application-multi',\
    tag:'language-multi',\
    tag:'platform-multi',\
    tag:'attack-sqli'"

# XSS Protection
SecRule ARGS "@detectXSS" \
    "id:1002,\
    phase:2,\
    block,\
    msg:'XSS Attack Detected',\
    tag:'application-multi',\
    tag:'language-multi',\
    tag:'platform-multi',\
    tag:'attack-xss'"

# File Upload Protection
SecRule FILES "@detectFileUploads" \
    "id:1003,\
    phase:2,\
    block,\
    msg:'Malicious File Upload Detected',\
    tag:'application-multi',\
    tag:'language-multi',\
    tag:'attack-fileupload'"
```

### Detective Controls

#### Logging and Monitoring
```yaml
# Fluentd Configuration for Security Logs
<source>
  @type tail
  path /var/log/nginx/access.log
  pos_file /var/log/fluentd/nginx.access.log.pos
  tag nginx.access
  format json
  time_key time
  time_format %Y-%m-%dT%H:%M:%S.%NZ
</source>

<filter nginx.access>
  @type grep
  <regexp>
    key message
    pattern (error|forbidden|unauthorized|attack|injection|xss|sql)
  </regexp>
  add_tag_prefix security.
</filter>

<match security.**>
  @type elasticsearch
  host elasticsearch.logging.svc.cluster.local
  port 9200
  index_name security-logs
  type_name _doc
  include_tag_key true
  tag_key @log_name
  flush_interval 1s
</match>
```

#### Security Metrics
```javascript
// Security Metrics Collection
const securityMetrics = {
  // Authentication Metrics
  authAttempts: new Counter({
    name: 'security_auth_attempts_total',
    help: 'Total authentication attempts',
    labelNames: ['status', 'method']
  }),
  
  // Attack Detection Metrics
  attacksBlocked: new Counter({
    name: 'security_attacks_blocked_total',
    help: 'Total number of attacks blocked',
    labelNames: ['attack_type', 'source_ip']
  }),
  
  // Security Events
  securityEvents: new Counter({
    name: 'security_events_total',
    help: 'Total security events',
    labelNames: ['severity', 'event_type']
  }),
  
  // Failed Login Attempts
  failedLogins: new Counter({
    name: 'security_failed_logins_total',
    help: 'Total failed login attempts',
    labelNames: ['username', 'source_ip']
  })
};
```

### Corrective Controls

#### Automated Response
```yaml
# Falco Rules for Security Events
- rule: Suspicious Process Started in Container
  desc: >
    A process started in a container that shouldn't be running this type of executable
  condition: >
    spawned_process and
    container and
    proc.name in (nc, ncat, netcat, wget, curl, bash, sh)
  output: >
    Suspicious process started in container (user=%user.name container=%container.name 
    process=%proc.name parent=%proc.pname cmdline=%proc.cmdline)
  priority: WARNING
  tags: [container, process]

- rule: Unexpected File Access
  desc: >
    Sensitive file accessed outside of expected contexts
  condition: >
    open_read and
    fd.name in (/etc/passwd, /etc/shadow, /etc/hosts, /root/.ssh/)
  output: >
    Sensitive file accessed (user=%user.name command=%proc.cmdline 
    file=%fd.name container=%container.name)
  priority: WARNING
  tags: [filesystem, host]

- rule: Potential SQL Injection
  desc: >
    Potential SQL injection attack detected
  condition: >
    http.request and
    http.body contains "union" and
    http.body contains "select"
  output: >
    Potential SQL injection attack (source=%source.ip dest=%dest.port 
    url=%http.url body=%http.body)
  priority: HIGH
  tags: [web, attack]
```

## Authentication & Authorization

### OAuth 2.0 Implementation
```javascript
// Authentication Service
class AuthService {
  constructor() {
    this.providers = {
      github: new GitHubOAuthProvider(),
      google: new GoogleOAuthProvider(),
      discord: new DiscordOAuthProvider()
    };
  }
  
  async authenticate(provider, code, state) {
    const oauthProvider = this.providers[provider];
    if (!oauthProvider) {
      throw new Error('Unsupported OAuth provider');
    }
    
    // Validate state parameter
    if (!this.validateState(state)) {
      throw new Error('Invalid state parameter');
    }
    
    // Exchange code for tokens
    const tokens = await oauthProvider.exchangeCode(code);
    
    // Get user profile
    const profile = await oauthProvider.getProfile(tokens.access_token);
    
    // Create or update user
    const user = await this.findOrCreateUser(profile);
    
    // Generate JWT
    const jwt = this.generateJWT(user);
    
    return { user, jwt };
  }
  
  generateJWT(user) {
    return jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        permissions: user.permissions
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1h',
        issuer: 'rabbit-r1-hub',
        audience: 'rabbit-r1-hub-users'
      }
    );
  }
  
  validateToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
}
```

### Role-Based Access Control (RBAC)
```javascript
// Authorization Middleware
const authorize = (permissions) => {
  return (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    try {
      const decoded = authService.validateToken(token);
      req.user = decoded;
      
      // Check permissions
      const hasPermission = permissions.every(permission =>
        decoded.permissions.includes(permission)
      );
      
      if (!hasPermission) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
      
      next();
    } catch (error) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
};

// Usage examples
app.get('/api/admin/users', authorize(['admin', 'read_users']), adminController.getUsers);
app.post('/api/projects', authorize(['user', 'create_project']), projectController.create);
app.delete('/api/projects/:id', authorize(['admin', 'delete_project']), projectController.delete);
```

### Session Management
```javascript
// Secure Session Configuration
const sessionConfig = {
  name: 'rabbit-r1-session',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 3600000, // 1 hour
    sameSite: 'strict'
  },
  store: new RedisStore({
    client: redisClient,
    prefix: 'sess:',
    ttl: 3600 // 1 hour
  })
};

// Session Security Middleware
app.use(session(sessionConfig));

// Rate Limiting
const rateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    securityMetrics.rateLimitExceeded.inc({ source_ip: req.ip });
    res.status(429).json({ error: 'Rate limit exceeded' });
  }
});
```

## Data Protection

### Encryption at Rest
```yaml
# Kubernetes Secret Encryption
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
      - configmaps
    providers:
      - aescbc:
          keys:
            - name: key1
              secret: <base64-encoded-32-byte-key>
      - identity: {}
      - kms:
          name: my-kms-provider
          endpoint: unix:///var/run/kmsplugin/socket.sock
          cachesize: 100
          timeout: 3s
```

### Encryption in Transit
```javascript
// TLS Configuration
const tlsConfig = {
  key: fs.readFileSync('/etc/ssl/private/rabbit-r1-hub.key'),
  cert: fs.readFileSync('/etc/ssl/certs/rabbit-r1-hub.crt'),
  ca: fs.readFileSync('/etc/ssl/certs/ca-bundle.crt'),
  minVersion: 'TLSv1.2',
  ciphers: [
    'ECDHE-ECDSA-AES256-GCM-SHA384',
    'ECDHE-RSA-AES256-GCM-SHA384',
    'ECDHE-ECDSA-CHACHA20-POLY1305',
    'ECDHE-RSA-CHACHA20-POLY1305',
    'ECDHE-ECDSA-AES128-GCM-SHA256',
    'ECDHE-RSA-AES128-GCM-SHA256'
  ],
  honorCipherOrder: true
};

// HTTPS Server
const server = https.createServer(tlsConfig, app);

// HSTS Header
app.use(helmet.hsts({
  maxAge: 31536000,
  includeSubDomains: true,
  preload: true
}));
```

### Data Masking
```javascript
// Data Masking Service
class DataMaskingService {
  static maskEmail(email) {
    const [username, domain] = email.split('@');
    const maskedUsername = username.slice(0, 2) + '*'.repeat(username.length - 2);
    return `${maskedUsername}@${domain}`;
  }
  
  static maskIPAddress(ip) {
    const parts = ip.split('.');
    return `${parts[0]}.${parts[1]}.*.*`;
  }
  
  static maskSensitiveData(data, userRole) {
    if (userRole === 'admin') {
      return data; // Admins see all data
    }
    
    return {
      ...data,
      email: this.maskEmail(data.email),
      ipAddress: this.maskIPAddress(data.ipAddress),
      personalInfo: undefined // Remove sensitive fields
    };
  }
}
```

## Network Security

### Firewall Rules
```bash
# iptables Rules
#!/bin/bash

# Flush existing rules
iptables -F
iptables -X
iptables -t nat -F
iptables -t nat -X

# Default policies
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT

# Allow loopback
iptables -A INPUT -i lo -j ACCEPT

# Allow established connections
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow SSH (rate limited)
iptables -A INPUT -p tcp --dport 22 -m state --state NEW -m recent --set
iptables -A INPUT -p tcp --dport 22 -m state --state NEW -m recent --update --seconds 60 --hitcount 4 -j DROP

# Allow HTTP/HTTPS
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT

# Allow application ports
iptables -A INPUT -p tcp --dport 3000 -j ACCEPT
iptables -A INPUT -p tcp --dport 6379 -s 10.0.0.0/8 -j ACCEPT
iptables -A INPUT -p tcp --dport 5432 -s 10.0.0.0/8 -j ACCEPT

# Log and drop
iptables -A INPUT -j LOG --log-prefix "INPUT-DROPPED: "
iptables -A INPUT -j DROP

# Save rules
iptables-save > /etc/iptables/rules.v4
```

### DDoS Protection
```nginx
# Rate Limiting Configuration
limit_req_zone $binary_remote_addr zone=general:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=api:10m rate=5r/s;
limit_req_zone $binary_remote_addr zone=search:10m rate=2r/s;

server {
    # General rate limiting
    limit_req zone=general burst=20 nodelay;
    
    location /api/ {
        limit_req zone=api burst=10 nodelay;
        proxy_pass http://backend;
    }
    
    location /api/search {
        limit_req zone=search burst=5 nodelay;
        proxy_pass http://backend;
    }
    
    # Connection limiting
    limit_conn zone=addr conn=10;
}
```

## Application Security

### Input Validation
```javascript
// Input Validation Middleware
const Joi = require('joi');

const schemas = {
  project: Joi.object({
    name: Joi.string().min(1).max(255).required(),
    description: Joi.string().max(1000).optional(),
    category: Joi.string().valid('exploits', 'mods', 'roms', 'tools', 'hardware', 'security', 'community').required(),
    link: Joi.string().uri().required(),
    author: Joi.string().min(1).max(100).required(),
    version: Joi.string().pattern(/^\d+\.\d+\.\d+$/).optional(),
    tags: Joi.array().items(Joi.string().max(50)).max(10).optional()
  }),
  
  search: Joi.object({
    query: Joi.string().min(1).max(100).required(),
    category: Joi.string().valid('exploits', 'mods', 'roms', 'tools', 'hardware', 'security', 'community').optional(),
    page: Joi.number().integer().min(1).max(1000).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20)
  })
};

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body || req.query);
    
    if (error) {
      securityMetrics.validationErrors.inc({ field: error.details[0].path.join('.') });
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    
    req.validated = value;
    next();
  };
};

// Usage
app.post('/api/projects', validate(schemas.project), projectController.create);
app.get('/api/search', validate(schemas.search), searchController.search);
```

### Output Encoding
```javascript
// XSS Protection
const he = require('he');

const sanitizeOutput = (data) => {
  if (typeof data === 'string') {
    return he.encode(data, {
      useNamedReferences: true,
      decimal: false
    });
  }
  
  if (Array.isArray(data)) {
    return data.map(sanitizeOutput);
  }
  
  if (data && typeof data === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = sanitizeOutput(value);
    }
    return sanitized;
  }
  
  return data;
};

// Response Middleware
app.use((req, res, next) => {
  const originalJson = res.json;
  res.json = function(data) {
    return originalJson.call(this, sanitizeOutput(data));
  };
  next();
});
```

### Content Security Policy
```javascript
// CSP Configuration
const csp = helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: [
      "'self'",
      "'unsafe-inline'",
      "https://cdn.jsdelivr.net",
      "https://www.googletagmanager.com"
    ],
    styleSrc: [
      "'self'",
      "'unsafe-inline'",
      "https://fonts.googleapis.com"
    ],
    imgSrc: [
      "'self'",
      "data:",
      "https:",
      "https://github.com"
    ],
    fontSrc: [
      "'self'",
      "data:",
      "https://fonts.gstatic.com"
    ],
    connectSrc: [
      "'self'",
      "https://api.github.com",
      "https://www.google-analytics.com"
    ],
    frameSrc: ["'none'"],
    objectSrc: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
    frameAncestors: ["'none'"],
    upgradeInsecureRequests: []
  },
  reportOnly: false
});
```

## Infrastructure Security

### Container Security
```dockerfile
# Secure Dockerfile
FROM node:18-alpine AS builder

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY --chown=nodejs:nodejs . .

# Switch to non-root user
USER nodejs

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

EXPOSE 3000

CMD ["node", "server.js"]
```

### Kubernetes Security
```yaml
# Pod Security Policy
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: rabbit-r1-hub-psp
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
    - ALL
  volumes:
    - 'configMap'
    - 'emptyDir'
    - 'projected'
    - 'secret'
    - 'downwardAPI'
    - 'persistentVolumeClaim'
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'RunAsAny'
  fsGroup:
    rule: 'RunAsAny'
  readOnlyRootFilesystem: true
  securityContext:
    runAsNonRoot: true
    runAsUser: 1001
    fsGroup: 1001
```

## Incident Response

### Incident Classification
```yaml
# Incident Severity Levels
severities:
  critical:
    description: "System compromise, data breach, or major service disruption"
    response_time: "15 minutes"
    escalation: "Immediate to CISO and executive team"
    examples:
      - "Confirmed data breach"
      - "Ransomware infection"
      - "Complete service outage"
      
  high:
    description: "Security incident with potential impact"
    response_time: "1 hour"
    escalation: "Security team lead within 1 hour"
    examples:
      - "Active attack in progress"
      - "Privilege escalation attempt"
      - "Significant service degradation"
      
  medium:
    description: "Security event requiring investigation"
    response_time: "4 hours"
    escalation: "Security team within 4 hours"
    examples:
      - "Suspicious activity detected"
      - "Policy violation"
      - "Minor service impact"
      
  low:
    description: "Security event for documentation"
    response_time: "24 hours"
    escalation: "Security team within 24 hours"
    examples:
      - "Failed login attempts"
      - "Configuration issues"
      - "Minor policy violations"
```

### Incident Response Playbook
```bash
#!/bin/bash
# scripts/incident-response.sh

INCIDENT_ID=$1
SEVERITY=$2
DESCRIPTION=$3

if [[ -z $INCIDENT_ID || -z $SEVERITY || -z $DESCRIPTION ]]; then
    echo "Usage: $0 <incident-id> <severity> <description>"
    exit 1
fi

echo "Initiating incident response for $INCIDENT_ID"

# Create incident channel
curl -X POST "https://slack.com/api/conversations.create" \
    -H "Authorization: Bearer $SLACK_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
        \"name\": \"incident-$INCIDENT_ID\",
        \"is_private\": true
    }"

# Notify incident response team
curl -X POST "https://slack.com/api/chat.postMessage" \
    -H "Authorization: Bearer $SLACK_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
        \"channel\": \"incidents\",
        \"text\": \"🚨 Incident $INCIDENT_ID declared\\nSeverity: $SEVERITY\\nDescription: $DESCRIPTION\\nChannel: #incident-$INCIDENT_ID\"
    }"

# Create incident ticket
curl -X POST "https://api.atlassian.com/jira/rest/api/3/issue" \
    -H "Authorization: Bearer $JIRA_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
        \"fields\": {
            \"project\": { \"key\": \"SEC\" },
            \"summary\": \"Security Incident: $INCIDENT_ID\",
            \"description\": \"$DESCRIPTION\",
            \"issuetype\": { \"name\": \"Security Incident\" },
            \"priority\": { \"name\": \"$SEVERITY\" }
        }
    }"

# Start logging
echo "$(date): Incident $INCIDENT_ID initiated with severity $SEVERITY" >> /var/log/security/incidents.log

# Enable enhanced monitoring
docker-compose exec app node scripts/enable-enhanced-monitoring.js $INCIDENT_ID
echo "Incident ID: $INCIDENT_ID" >> /var/log/security/incidents.log

echo "Incident response initiated for $INCIDENT_ID"
```

### Containment Procedures
```bash
# scripts/containment.sh

#!/bin/bash

INCIDENT_ID=$1
CONTAINMENT_TYPE=$2

case $CONTAINMENT_TYPE in
    "isolate-affected-pods")
        echo "Isolating affected containers for incident $INCIDENT_ID"
        docker-compose stop app
        echo "Containers isolated for incident $INCIDENT_ID" >> /var/log/security/incidents.log
        ;;
    "block-malicious-ips")
        echo "Blocking malicious IPs for incident $INCIDENT_ID"
        # Add IP blocking rules
        iptables -A INPUT -s MALICIOUS_IP -j DROP
        ;;
    "disable-affected-accounts")
        echo "Disabling affected accounts for incident $INCIDENT_ID"
        # Disable user accounts
        ;;
    "enable-enhanced-monitoring")
        echo "Enabling enhanced monitoring for incident $INCIDENT_ID"
        docker-compose exec app node scripts/enable-enhanced-monitoring.js $INCIDENT_ID
        ;;
    *)
        echo "Unknown containment type: $CONTAINMENT_TYPE"
        exit 1
        ;;
esac
```

## Security Monitoring

### SIEM Integration
```yaml
# Elasticsearch Security Rules
PUT _security_rule/ransomware_detection
{
  "rule_id": "ransomware_detection",
  "description": "Detect potential ransomware activity",
  "severity": "critical",
  "query": {
    "bool": {
      "must": [
        {
          "term": {
            "event.category": "file"
          }
        },
        {
          "term": {
            "event.action": "encryption"
          }
        },
        {
          "range": {
            "@timestamp": {
              "gte": "now-5m"
            }
          }
        }
      ]
    }
  },
  "actions": [
    {
      "type": "webhook",
      "destination": "https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK",
      "template": "🚨 Potential ransomware activity detected: {{rule.description}}"
    }
  ]
}
```

### Threat Intelligence
```javascript
// Threat Intelligence Service
class ThreatIntelligenceService {
  constructor() {
    this.providers = [
      new VirusTotalProvider(),
      new AbuseIPDBProvider(),
      new OTXProvider()
    ];
  }
  
  async checkThreatIntelligence(ip, domain, hash) {
    const threats = await Promise.all(
      this.providers.map(provider => 
        provider.checkThreat(ip, domain, hash)
      )
    );
    
    return {
      isMalicious: threats.some(threat => threat.isMalicious),
      threats: threats.filter(threat => threat.isMalicious),
      riskScore: this.calculateRiskScore(threats)
    };
  }
  
  calculateRiskScore(threats) {
    // Implement risk scoring algorithm
    return threats.reduce((score, threat) => score + threat.severity, 0);
  }
}

// Integration with authentication
app.post('/auth/login', async (req, res) => {
  const { username, password, ip } = req.body;
  
  // Check threat intelligence
  const threatInfo = await threatIntel.checkThreatIntelligence(ip);
  
  if (threatInfo.isMalicious) {
    securityMetrics.maliciousLoginAttempts.inc({ source_ip: ip });
    return res.status(403).json({ error: 'Access denied' });
  }
  
  // Continue with authentication...
});
```

## Compliance

### GDPR Compliance
```javascript
// GDPR Data Handling
class GDPRService {
  async handleDataSubjectRequest(requestType, userId, contactInfo) {
    switch (requestType) {
      case 'access':
        return this.exportUserData(userId);
      case 'rectification':
        return this.rectifyUserData(userId, contactInfo);
      case 'erasure':
        return this.deleteUserData(userId);
      case 'portability':
        return this.exportPortableUserData(userId);
      case 'restriction':
        return this.restrictUserData(userId);
      default:
        throw new Error('Invalid request type');
    }
  }
  
  async deleteUserData(userId) {
    // Log deletion request
    await this.auditLog.log({
      action: 'data_deletion_request',
      userId: userId,
      timestamp: new Date(),
      requestor: contactInfo
    });
    
    // Delete user data from all systems
    await Promise.all([
      this.database.deleteUser(userId),
      this.cache.deleteUser(userId),
      this.searchEngine.deleteUser(userId),
      this.analytics.deleteUser(userId)
    ]);
    
    // Confirm deletion
    await this.auditLog.log({
      action: 'data_deletion_completed',
      userId: userId,
      timestamp: new Date()
    });
  }
}
```

### SOC 2 Controls
```yaml
# SOC 2 Control Implementation
controls:
  security:
    - id: "CC1.1"
      name: "Control Environment"
      description: "Management establishes structures, reporting lines, and authorities to achieve security objectives"
      implementation: "Security governance framework with defined roles and responsibilities"
      
    - id: "CC2.1"
      name: "Communication of Responsibilities"
      description: "Personnel understand their roles and responsibilities"
      implementation: "Regular security training and documented procedures"
      
  availability:
    - id: "A1.1"
      name: "Availability Objectives"
      description: "System availability meets commitments"
      implementation: "99.9% uptime SLA with monitoring and alerting"
      
  processing_integrity:
    - id: "PI1.1"
      name: "Processing Integrity Objectives"
      description: "System processing is complete, valid, accurate, timely, and authorized"
      implementation: "Data validation and audit trails"
      
  confidentiality:
    - id: "C1.1"
      name: "Confidentiality Objectives"
      description: "Information is protected from unauthorized access"
      implementation: "Encryption and access controls"
      
  privacy:
    - id: "P1.1"
      name: "Privacy Objectives"
      description: "Personal information is protected according to commitments"
      implementation: "GDPR compliance and privacy controls"
```

## Security Testing

### Penetration Testing
```bash
#!/bin/bash
# scripts/security-test.sh

echo "Running security tests..."

# OWASP ZAP Baseline Scan
docker run -t owasp/zap2docker-stable zap-baseline.py \
    -t http://localhost:3000 \
    -J security-report.json

# SQLMap Testing
sqlmap -u "http://localhost:3000/api/search" \
    --data="query=test" \
    --level=3 \
    --risk=2 \
    --batch

# Nikto Web Scanner
nikto -h http://localhost:3000 \
    -output security-nikto.txt \
    -Format txt

# SSL/TLS Testing
testssl.sh https://localhost:3000 \
    --htmlfile security-ssl.html

echo "Security tests completed. Check reports directory."
```

### Security Code Review
```javascript
// Security Code Review Checklist
const securityChecklist = {
  authentication: [
    'Password complexity requirements',
    'Multi-factor authentication',
    'Session timeout configuration',
    'Secure password storage (bcrypt/scrypt/argon2)',
    'Account lockout mechanisms'
  ],
  
  authorization: [
    'Principle of least privilege',
    'Role-based access control',
    'Permission validation on all endpoints',
    'Cross-tenant data isolation',
    'Admin access controls'
  ],
  
  dataProtection: [
    'Encryption at rest',
    'Encryption in transit',
    'Sensitive data masking',
    'Data retention policies',
    'Secure data disposal'
  ],
  
  inputValidation: [
    'SQL injection prevention',
    'XSS prevention',
    'CSRF protection',
    'File upload validation',
    'Input length limits'
  ],
  
  infrastructure: [
    'Container security',
    'Network segmentation',
    'Firewall configuration',
    'SSL/TLS configuration',
    'Monitoring and logging'
  ]
};

// Automated Security Testing
const runSecurityTests = async () => {
  const results = {};
  
  for (const [category, checks] of Object.entries(securityChecklist)) {
    results[category] = {};
    
    for (const check of checks) {
      try {
        const result = await runSecurityCheck(check);
        results[category][check] = result;
      } catch (error) {
        results[category][check] = {
          status: 'failed',
          error: error.message
        };
      }
    }
  }
  
  return results;
};
```

---

**Document Version**: 1.0.0  
**Last Updated**: November 23, 2025  
**Next Review**: February 23, 2026
