// Enterprise Security Module for Rabbit R1 Hub
// Version: 1.0.0
// Implements client-side security validation and authentication

class SecurityManager {
    constructor() {
        this.sessionToken = null;
        this.userRole = 'anonymous';
        this.csrfToken = this.generateCSRFToken();
        this.securityConfig = {
            maxLoginAttempts: 5,
            lockoutDuration: 15 * 60 * 1000, // 15 minutes
            sessionTimeout: 30 * 60 * 1000, // 30 minutes
            allowedOrigins: ['https://rabbit-r1-hub.com', 'https://www.rabbit-r1-hub.com']
        };
        
        this.initializeSecurity();
    }

    initializeSecurity() {
        this.setupCSRFProtection();
        this.validateEnvironment();
        this.setupSessionManagement();
        this.initializeSecurityHeaders();
        this.setupInputValidation();
        this.setupSecurityMonitoring();
    }

    // Generate CSRF Token
    generateCSRFToken() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    // Setup CSRF Protection
    setupCSRFProtection() {
        // Add CSRF token to all forms
        document.addEventListener('DOMContentLoaded', () => {
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                const csrfInput = document.createElement('input');
                csrfInput.type = 'hidden';
                csrfInput.name = 'csrf_token';
                csrfInput.value = this.csrfToken;
                form.appendChild(csrfInput);
            });
        });

        // Validate CSRF token on form submissions
        document.addEventListener('submit', (e) => {
            const form = e.target;
            const token = form.querySelector('input[name="csrf_token"]');
            if (!token || token.value !== this.csrfToken) {
                e.preventDefault();
                this.logSecurityEvent('CSRF_TOKEN_MISMATCH', { form: form.action });
                this.showSecurityError('Security validation failed');
            }
        });
    }

    // Validate Environment Security
    validateEnvironment() {
        // Check for secure context
        if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
            this.logSecurityEvent('INSECURE_PROTOCOL', { url: location.href });
            console.warn('⚠️ Warning: Site should be served over HTTPS in production');
        }

        // Validate Content Security Policy
        if (!document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
            this.logSecurityEvent('MISSING_CSP', { url: location.href });
            console.warn('⚠️ Warning: Content Security Policy not detected');
        }

        // Check for console access in production
        if (location.hostname !== 'localhost' && console.clear) {
            this.protectConsole();
        }
    }

    // Protect console in production
    protectConsole() {
        const originalLog = console.log;
        const originalWarn = console.warn;
        const originalError = console.error;

        console.log = function(...args) {
            if (args[0] && args[0].includes('rabbit-r1')) {
                return originalLog.apply(console, args);
            }
        };

        console.warn = function(...args) {
            if (args[0] && args[0].includes('rabbit-r1')) {
                return originalWarn.apply(console, args);
            }
        };

        console.error = function(...args) {
            if (args[0] && args[0].includes('rabbit-r1')) {
                return originalError.apply(console, args);
            }
        };
    }

    // Setup Session Management
    setupSessionManagement() {
        // Check existing session
        const sessionData = localStorage.getItem('rabbit_r1_session');
        if (sessionData) {
            try {
                const session = JSON.parse(sessionData);
                if (this.validateSession(session)) {
                    this.sessionToken = session.token;
                    this.userRole = session.role;
                    this.extendSession();
                } else {
                    this.clearSession();
                }
            } catch (error) {
                this.clearSession();
                this.logSecurityEvent('INVALID_SESSION', { error: error.message });
            }
        }

        // Setup session timeout
        this.sessionTimer = setInterval(() => {
            if (this.sessionToken) {
                this.checkSessionTimeout();
            }
        }, 60000); // Check every minute
    }

    // Validate Session
    validateSession(session) {
        return session && 
               session.token && 
               session.role && 
               session.expiresAt && 
               Date.now() < session.expiresAt &&
               this.allowedOrigin(session.origin);
    }

    // Check if origin is allowed
    allowedOrigin(origin) {
        return this.securityConfig.allowedOrigins.includes(origin) || 
               origin === 'localhost';
    }

    // Extend Session
    extendSession() {
        const sessionData = {
            token: this.sessionToken,
            role: this.userRole,
            expiresAt: Date.now() + this.securityConfig.sessionTimeout,
            origin: location.origin
        };
        localStorage.setItem('rabbit_r1_session', JSON.stringify(sessionData));
    }

    // Check Session Timeout
    checkSessionTimeout() {
        const sessionData = localStorage.getItem('rabbit_r1_session');
        if (sessionData) {
            const session = JSON.parse(sessionData);
            if (Date.now() >= session.expiresAt) {
                this.clearSession();
                this.showSessionExpired();
            } else {
                this.extendSession();
            }
        }
    }

    // Clear Session
    clearSession() {
        localStorage.removeItem('rabbit_r1_session');
        this.sessionToken = null;
        this.userRole = 'anonymous';
    }

    // Initialize Security Headers
    initializeSecurityHeaders() {
        // Add meta tags for additional security
        const head = document.head;
        
        const metaTags = [
            { name: 'referrer', content: 'strict-origin-when-cross-origin' },
            { name: 'robots', content: 'noindex, nofollow' },
            { httpEquiv: 'X-Content-Type-Options', content: 'nosniff' },
            { httpEquiv: 'X-Frame-Options', content: 'SAMEORIGIN' },
            { httpEquiv: 'X-XSS-Protection', content: '1; mode=block' }
        ];

        metaTags.forEach(tag => {
            if (!document.querySelector(`meta[name="${tag.name}"]`) && 
                !document.querySelector(`meta[http-equiv="${tag.httpEquiv}"]`)) {
                const meta = document.createElement('meta');
                if (tag.name) meta.name = tag.name;
                if (tag.httpEquiv) meta.httpEquiv = tag.httpEquiv;
                meta.content = tag.content;
                head.appendChild(meta);
            }
        });
    }

    // Setup Input Validation
    setupInputValidation() {
        // Validate all input fields
        document.addEventListener('input', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                this.validateInput(e.target);
            }
        });

        // Sanitize user input
        const originalCreateElement = document.createElement;
        document.createElement = function(tagName) {
            const element = originalCreateElement.call(this, tagName);
            if (tagName.toLowerCase() === 'script') {
                throw new Error('Script creation blocked for security');
            }
            return element;
        };
    }

    // Validate Input
    validateInput(input) {
        const value = input.value;
        const maxLength = parseInt(input.getAttribute('maxlength')) || 1000;
        
        // Length validation
        if (value.length > maxLength) {
            input.value = value.substring(0, maxLength);
            this.logSecurityEvent('INPUT_TOO_LONG', { 
                element: input.id || input.name, 
                length: value.length 
            });
        }

        // XSS Prevention
        const xssPatterns = [
            /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
            /javascript:/gi,
            /on\w+\s*=/gi,
            /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi
        ];

        xssPatterns.forEach(pattern => {
            if (pattern.test(value)) {
                input.value = this.sanitizeInput(value);
                this.logSecurityEvent('XSS_ATTEMPT', { 
                    element: input.id || input.name, 
                    value: value.substring(0, 100) 
                });
            }
        });
    }

    // Sanitize Input
    sanitizeInput(input) {
        return input
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;');
    }

    // Setup Security Monitoring
    setupSecurityMonitoring() {
        // Monitor suspicious activity
        let failedAttempts = 0;
        let lastAttemptTime = 0;

        // Track rapid requests
        const requestTracker = new Map();
        
        // Intercept fetch requests for monitoring
        const originalFetch = window.fetch;
        window.fetch = function(...args) {
            const url = args[0];
            const now = Date.now();
            
            // Track request frequency
            const key = typeof url === 'string' ? url.split('?')[0] : 'api_request';
            const requests = requestTracker.get(key) || [];
            const recentRequests = requests.filter(time => now - time < 60000); // Last minute
            
            if (recentRequests.length > 100) { // More than 100 requests per minute
                window.securityManager.logSecurityEvent('RATE_LIMIT_EXCEEDED', { url: key });
                return Promise.reject(new Error('Rate limit exceeded'));
            }
            
            recentRequests.push(now);
            requestTracker.set(key, recentRequests);
            
            return originalFetch.apply(this, args).catch(error => {
                window.securityManager.logSecurityEvent('API_ERROR', { url: key, error: error.message });
                throw error;
            });
        };

        // Monitor console errors
        window.addEventListener('error', (e) => {
            this.logSecurityEvent('JAVASCRIPT_ERROR', {
                message: e.message,
                filename: e.filename,
                lineno: e.lineno
            });
        });
    }

    // Authentication System
    async authenticate(credentials) {
        try {
            // Validate credentials format
            if (!this.validateCredentials(credentials)) {
                throw new Error('Invalid credentials format');
            }

            // Hash password client-side (in addition to server-side)
            const hashedPassword = await this.hashPassword(credentials.password);
            
            // Make authentication request
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': this.csrfToken
                },
                body: JSON.stringify({
                    username: credentials.username,
                    password: hashedPassword
                })
            });

            if (response.ok) {
                const data = await response.json();
                this.sessionToken = data.token;
                this.userRole = data.role;
                this.extendSession();
                return { success: true, user: data.user };
            } else {
                throw new Error('Authentication failed');
            }
        } catch (error) {
            this.logSecurityEvent('AUTH_FAILED', { error: error.message });
            return { success: false, error: error.message };
        }
    }

    // Validate Credentials
    validateCredentials(credentials) {
        return credentials && 
               typeof credentials.username === 'string' && 
               credentials.username.length >= 3 && 
               credentials.username.length <= 50 &&
               typeof credentials.password === 'string' && 
               credentials.password.length >= 8;
    }

    // Hash Password
    async hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password + 'rabbit-r1-salt');
        const hash = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
    }

    // Logout
    logout() {
        this.clearSession();
        this.logSecurityEvent('USER_LOGOUT', { user: this.userRole });
        window.location.href = '/login';
    }

    // Check Authorization
    hasRole(requiredRole) {
        const roleHierarchy = {
            'anonymous': 0,
            'user': 1,
            'moderator': 2,
            'admin': 3
        };
        
        return roleHierarchy[this.userRole] >= roleHierarchy[requiredRole];
    }

    // Log Security Events
    logSecurityEvent(event, data) {
        const securityEvent = {
            timestamp: new Date().toISOString(),
            event: event,
            data: data,
            userAgent: navigator.userAgent,
            ip: this.getClientIP(),
            sessionId: this.sessionToken
        };

        // Send to security monitoring endpoint
        fetch('/api/security/log', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': this.csrfToken
            },
            body: JSON.stringify(securityEvent)
        }).catch(error => {
            console.error('Failed to log security event:', error);
        });

        // Also log locally for debugging
        if (location.hostname === 'localhost') {
            console.log('🔒 Security Event:', securityEvent);
        }
    }

    // Get Client IP (approximate)
    getClientIP() {
        // In production, this would come from server headers
        return 'client_ip_hidden';
    }

    // Show Security Error
    showSecurityError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'security-error';
        errorDiv.innerHTML = `
            <div class="security-error-content">
                <h3>⚠️ Security Alert</h3>
                <p>${message}</p>
                <button onclick="this.parentElement.parentElement.remove()">Dismiss</button>
            </div>
        `;
        
        // Add styles if not already present
        if (!document.querySelector('#security-error-styles')) {
            const style = document.createElement('style');
            style.id = 'security-error-styles';
            style.textContent = `
                .security-error {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: #EF5350;
                    color: white;
                    padding: 20px;
                    border-radius: 8px;
                    z-index: 10000;
                    max-width: 400px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                }
                .security-error h3 {
                    margin: 0 0 10px 0;
                }
                .security-error button {
                    background: white;
                    color: #EF5350;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 4px;
                    cursor: pointer;
                    margin-top: 10px;
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(errorDiv);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (errorDiv.parentElement) {
                errorDiv.remove();
            }
        }, 10000);
    }

    // Show Session Expired
    showSessionExpired() {
        this.showSecurityError('Your session has expired. Please log in again.');
        setTimeout(() => {
            window.location.href = '/login';
        }, 3000);
    }
}

// Initialize Security Manager
window.securityManager = new SecurityManager();

// Export for global use
window.SecurityManager = SecurityManager;
