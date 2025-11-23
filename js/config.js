// Enterprise Configuration Management
// Rabbit R1 Hub - Environment-Specific Configuration

class ConfigurationManager {
    constructor() {
        this.environment = this.detectEnvironment();
        this.config = this.loadConfiguration();
        this.secrets = new Map();
        this.validateConfiguration();
    }

    // Detect current environment
    detectEnvironment() {
        const hostname = window.location.hostname;
        
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'development';
        } else if (hostname.includes('staging') || hostname.includes('test')) {
            return 'staging';
        } else {
            return 'production';
        }
    }

    // Load environment-specific configuration
    loadConfiguration() {
        const baseConfig = {
            app: {
                name: 'Rabbit R1 Hub',
                version: '2.3.0',
                description: 'Complete Rabbit R1 Resource Center'
            },
            api: {
                timeout: 5000,
                retries: 3,
                baseUrl: this.getApiBaseUrl()
            },
            monitoring: {
                enabled: true,
                endpoint: '/api/monitoring/metrics',
                healthCheck: '/health',
                interval: 30000
            },
            security: {
                csrf: true,
                sessionTimeout: 1800000, // 30 minutes
                rateLimiting: this.environment !== 'development'
            },
            features: {
                debugMode: this.environment === 'development',
                mockData: this.environment === 'development',
                hotReload: this.environment === 'development',
                caching: this.environment !== 'development',
                cdn: this.environment === 'production'
            }
        };

        // Environment-specific overrides
        const envConfigs = {
            development: {
                api: { timeout: 10000, baseUrl: 'http://localhost:3000' },
                monitoring: { level: 'debug', console: true },
                security: { rateLimiting: false, ssl: false },
                features: { debugMode: true, mockData: true, hotReload: true }
            },
            staging: {
                api: { timeout: 5000, baseUrl: 'https://staging.rabbit-r1-hub.com' },
                monitoring: { level: 'info', console: false },
                security: { rateLimiting: true, ssl: true },
                features: { debugMode: false, mockData: false, hotReload: false }
            },
            production: {
                api: { timeout: 3000, baseUrl: 'https://api.rabbit-r1-hub.com' },
                monitoring: { level: 'warn', console: false, alerting: true },
                security: { rateLimiting: true, ssl: true, headers: { csp: true, hsts: true } },
                features: { debugMode: false, mockData: false, hotReload: false, caching: true, cdn: true }
            }
        };

        return this.mergeConfig(baseConfig, envConfigs[this.environment] || {});
    }

    // Get API base URL based on environment
    getApiBaseUrl() {
        const hostname = window.location.hostname;
        
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'http://localhost:3000';
        } else if (hostname.includes('staging')) {
            return 'https://staging.rabbit-r1-hub.com';
        } else {
            return 'https://api.rabbit-r1-hub.com';
        }
    }

    // Deep merge configuration objects
    mergeConfig(base, override) {
        const result = { ...base };
        
        for (const key in override) {
            if (override[key] && typeof override[key] === 'object' && !Array.isArray(override[key])) {
                result[key] = this.mergeConfig(result[key] || {}, override[key]);
            } else {
                result[key] = override[key];
            }
        }
        
        return result;
    }

    // Validate configuration
    validateConfiguration() {
        const required = ['app', 'api', 'monitoring', 'security'];
        
        for (const key of required) {
            if (!this.config[key]) {
                throw new Error(`Missing required configuration: ${key}`);
            }
        }

        // Validate API configuration
        if (!this.config.api.baseUrl) {
            throw new Error('API base URL is required');
        }

        // Validate monitoring configuration
        if (!this.config.monitoring.endpoint) {
            throw new Error('Monitoring endpoint is required');
        }

        // Log configuration in development
        if (this.environment === 'development') {
            console.log('🔧 Configuration loaded:', {
                environment: this.environment,
                config: this.config
            });
        }
    }

    // Get configuration value
    get(path, defaultValue = null) {
        const keys = path.split('.');
        let current = this.config;
        
        for (const key of keys) {
            if (current && typeof current === 'object' && key in current) {
                current = current[key];
            } else {
                return defaultValue;
            }
        }
        
        return current;
    }

    // Set configuration value (runtime only)
    set(path, value) {
        const keys = path.split('.');
        let current = this.config;
        
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!current[key] || typeof current[key] !== 'object') {
                current[key] = {};
            }
            current = current[key];
        }
        
        current[keys[keys.length - 1]] = value;
    }

    // Load secrets securely
    async loadSecrets() {
        try {
            // In production, secrets should be served by backend with proper authentication
            const response = await fetch('/api/config/secrets', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.getSessionToken()}`,
                    'X-CSRF-Token': window.securityManager?.csrfToken
                }
            });

            if (response.ok) {
                const secrets = await response.json();
                this.storeSecrets(secrets);
            } else {
                console.warn('Failed to load secrets, using environment variables');
                this.loadEnvironmentSecrets();
            }
        } catch (error) {
            console.error('Error loading secrets:', error);
            this.loadEnvironmentSecrets();
        }
    }

    // Get session token
    getSessionToken() {
        return window.securityManager?.sessionToken || localStorage.getItem('rabbit_r1_session');
    }

    // Store secrets in memory (never in localStorage)
    storeSecrets(secrets) {
        for (const [key, value] of Object.entries(secrets)) {
            this.secrets.set(key, value);
        }
    }

    // Load environment secrets (fallback for development)
    loadEnvironmentSecrets() {
        // Only in development - never expose secrets in production
        if (this.environment === 'development') {
            const devSecrets = {
                'API_KEY': 'dev-api-key-placeholder',
                'ANALYTICS_ID': 'dev-analytics-placeholder',
                // Note: Sentry removed for free/open-source compliance
            };
            
            this.storeSecrets(devSecrets);
        }
    }

    // Get secret value
    getSecret(key, defaultValue = null) {
        return this.secrets.get(key) || defaultValue;
    }

    // Check if feature is enabled
    isFeatureEnabled(feature) {
        return this.get(`features.${feature}`, false);
    }

    // Get current environment
    getEnvironment() {
        return this.environment;
    }

    // Check if in production
    isProduction() {
        return this.environment === 'production';
    }

    // Check if in development
    isDevelopment() {
        return this.environment === 'development';
    }

    // Get API configuration
    getApiConfig() {
        return this.config.api;
    }

    // Get monitoring configuration
    getMonitoringConfig() {
        return this.config.monitoring;
    }

    // Get security configuration
    getSecurityConfig() {
        return this.config.security;
    }

    // Export configuration (for debugging)
    exportConfig() {
        if (this.environment === 'development') {
            return {
                environment: this.environment,
                config: this.config,
                secretsCount: this.secrets.size
                // Note: Secrets are not exported for security
            };
        }
        return { environment: this.environment };
    }

    // Initialize configuration
    async initialize() {
        await this.loadSecrets();
        
        // Apply configuration to global scope
        window.RABBIT_R1_CONFIG = this.config;
        window.RABBIT_R1_ENV = this.environment;
        
        // Log initialization
        if (this.isDevelopment()) {
            console.log('🔧 Configuration initialized:', this.exportConfig());
        }
    }
}

// Initialize configuration manager
window.configManager = new ConfigurationManager();

// Export for global use
window.ConfigurationManager = ConfigurationManager;
