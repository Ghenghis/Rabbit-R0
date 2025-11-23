// Enterprise Monitoring Module for Rabbit R1 Hub
// Version: 1.0.0
// Implements health checks, performance monitoring, and error tracking

class MonitoringManager {
    constructor() {
        this.metrics = {
            pageViews: 0,
            searchQueries: 0,
            errors: 0,
            performance: {},
            userSessions: 0
        };
        
        this.performanceThresholds = {
            pageLoad: 2000, // 2 seconds
            firstContentfulPaint: 1000, // 1 second
            largestContentfulPaint: 2500, // 2.5 seconds
            cumulativeLayoutShift: 0.1,
            firstInputDelay: 100
        };
        
        this.errorTracking = {
            enabled: true,
            maxErrors: 50,
            errorQueue: []
        };
        
        this.initializeMonitoring();
    }

    initializeMonitoring() {
        this.setupPerformanceMonitoring();
        this.setupErrorTracking();
        this.setupUserAnalytics();
        this.setupHealthChecks();
        this.setupMetricsCollection();
        this.initializeReporting();
    }

    // Performance Monitoring
    setupPerformanceMonitoring() {
        // Monitor page load performance
        window.addEventListener('load', () => {
            setTimeout(() => {
                this.collectPerformanceMetrics();
            }, 0);
        });

        // Monitor Core Web Vitals
        this.observeWebVitals();
        
        // Monitor resource loading
        this.monitorResourceLoading();
        
        // Monitor API performance
        this.monitorAPIPerformance();
    }

    // Collect Performance Metrics
    collectPerformanceMetrics() {
        const navigation = performance.getEntriesByType('navigation')[0];
        if (!navigation) return;

        const metrics = {
            pageLoadTime: navigation.loadEventEnd - navigation.loadEventStart,
            domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
            firstByte: navigation.responseStart - navigation.requestStart,
            domInteractive: navigation.domInteractive - navigation.navigationStart,
            domComplete: navigation.domComplete - navigation.navigationStart,
            timestamp: new Date().toISOString()
        };

        this.metrics.performance = metrics;
        this.evaluatePerformance(metrics);
        this.sendMetrics('performance', metrics);
    }

    // Observe Core Web Vitals
    observeWebVitals() {
        // Largest Contentful Paint (LCP)
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            this.metrics.performance.lcp = lastEntry.startTime;
            
            if (lastEntry.startTime > this.performanceThresholds.largestContentfulPaint) {
                this.logPerformanceIssue('LCP_SLOW', { value: lastEntry.startTime });
            }
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay (FID)
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            entries.forEach(entry => {
                this.metrics.performance.fid = entry.processingStart - entry.startTime;
                
                if (entry.processingStart - entry.startTime > this.performanceThresholds.firstInputDelay) {
                    this.logPerformanceIssue('FID_SLOW', { value: entry.processingStart - entry.startTime });
                }
            });
        }).observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift (CLS)
        let clsValue = 0;
        new PerformanceObserver((entryList) => {
            for (const entry of entryList.getEntries()) {
                if (!entry.hadRecentInput) {
                    clsValue += entry.value;
                }
            }
            this.metrics.performance.cls = clsValue;
            
            if (clsValue > this.performanceThresholds.cumulativeLayoutShift) {
                this.logPerformanceIssue('CLS_HIGH', { value: clsValue });
            }
        }).observe({ entryTypes: ['layout-shift'] });
    }

    // Monitor Resource Loading
    monitorResourceLoading() {
        const observer = new PerformanceObserver((entryList) => {
            entryList.getEntries().forEach(entry => {
                if (entry.duration > 3000) { // Resources taking longer than 3 seconds
                    this.logPerformanceIssue('SLOW_RESOURCE', {
                        name: entry.name,
                        duration: entry.duration,
                        size: entry.transferSize
                    });
                }
            });
        });
        
        observer.observe({ entryTypes: ['resource'] });
    }

    // Monitor API Performance
    monitorAPIPerformance() {
        const originalFetch = window.fetch;
        
        window.fetch = async function(...args) {
            const startTime = performance.now();
            const url = args[0];
            
            try {
                const response = await originalFetch.apply(this, args);
                const endTime = performance.now();
                const duration = endTime - startTime;
                
                window.monitoringManager.recordAPICall(url, response.status, duration);
                
                if (duration > 5000) { // API calls taking longer than 5 seconds
                    window.monitoringManager.logPerformanceIssue('SLOW_API', {
                        url: url,
                        duration: duration,
                        status: response.status
                    });
                }
                
                return response;
            } catch (error) {
                const endTime = performance.now();
                const duration = endTime - startTime;
                
                window.monitoringManager.recordAPICall(url, 0, duration, error);
                
                return Promise.reject(error);
            }
        };
    }

    // Record API Call
    recordAPICall(url, status, duration, error = null) {
        const apiCall = {
            url: url,
            status: status,
            duration: duration,
            error: error ? error.message : null,
            timestamp: new Date().toISOString()
        };
        
        this.sendMetrics('api_call', apiCall);
    }

    // Error Tracking
    setupErrorTracking() {
        // JavaScript errors
        window.addEventListener('error', (e) => {
            this.trackError('javascript', {
                message: e.message,
                filename: e.filename,
                lineno: e.lineno,
                colno: e.colno,
                stack: e.error ? e.error.stack : null
            });
        });

        // Unhandled promise rejections
        window.addEventListener('unhandledrejection', (e) => {
            this.trackError('promise', {
                message: e.reason ? e.reason.message : 'Unhandled promise rejection',
                stack: e.reason ? e.reason.stack : null
            });
        });

        // Resource loading errors
        window.addEventListener('error', (e) => {
            if (e.target !== window) {
                this.trackError('resource', {
                    element: e.target.tagName,
                    source: e.target.src || e.target.href,
                    type: e.target.type || 'unknown'
                });
            }
        }, true);
    }

    // Track Error
    trackError(type, details) {
        if (!this.errorTracking.enabled) return;
        
        const error = {
            type: type,
            details: details,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            sessionId: window.securityManager?.sessionToken || 'anonymous'
        };
        
        this.metrics.errors++;
        this.errorTracking.errorQueue.push(error);
        
        // Limit error queue size
        if (this.errorTracking.errorQueue.length > this.errorTracking.maxErrors) {
            this.errorTracking.errorQueue.shift();
        }
        
        this.sendMetrics('error', error);
        
        // Log locally for debugging
        if (location.hostname === 'localhost') {
            console.error('🚨 Error tracked:', error);
        }
    }

    // User Analytics
    setupUserAnalytics() {
        // Track page views
        this.trackPageView();
        
        // Track user interactions
        this.trackUserInteractions();
        
        // Track search usage
        this.trackSearchUsage();
        
        // Track session duration
        this.trackSessionDuration();
    }

    // Track Page View
    trackPageView() {
        this.metrics.pageViews++;
        
        const pageView = {
            path: window.location.pathname,
            referrer: document.referrer,
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString(),
            sessionId: window.securityManager?.sessionToken || 'anonymous'
        };
        
        this.sendMetrics('page_view', pageView);
    }

    // Track User Interactions
    trackUserInteractions() {
        const interactions = ['click', 'scroll', 'keydown'];
        
        interactions.forEach(eventType => {
            document.addEventListener(eventType, (e) => {
                // Throttle tracking to avoid too much data
                if (!this.lastInteraction || Date.now() - this.lastInteraction > 5000) {
                    this.lastInteraction = Date.now();
                    
                    const interaction = {
                        type: eventType,
                        target: e.target.tagName,
                        timestamp: new Date().toISOString()
                    };
                    
                    this.sendMetrics('user_interaction', interaction);
                }
            });
        });
    }

    // Track Search Usage
    trackSearchUsage() {
        const originalPerformSearch = window.performSearch;
        
        window.performSearch = function(...args) {
            window.monitoringManager.metrics.searchQueries++;
            
            const searchEvent = {
                query: document.getElementById('searchInput')?.value || '',
                resultsCount: window.searchResults?.length || 0,
                timestamp: new Date().toISOString()
            };
            
            window.monitoringManager.sendMetrics('search', searchEvent);
            
            return originalPerformSearch.apply(this, args);
        };
    }

    // Track Session Duration
    trackSessionDuration() {
        this.sessionStart = Date.now();
        
        window.addEventListener('beforeunload', () => {
            const sessionDuration = Date.now() - this.sessionStart;
            
            const sessionEvent = {
                duration: sessionDuration,
                pageViews: this.metrics.pageViews,
                searchQueries: this.metrics.searchQueries,
                errors: this.metrics.errors,
                timestamp: new Date().toISOString()
            };
            
            this.sendMetrics('session_end', sessionEvent);
        });
    }

    // Health Checks
    setupHealthChecks() {
        this.healthStatus = {
            overall: 'healthy',
            checks: {}
        };
        
        // Run health checks periodically
        setInterval(() => {
            this.runHealthChecks();
        }, 60000); // Every minute
        
        // Initial health check
        this.runHealthChecks();
    }

    // Run Health Checks
    async runHealthChecks() {
        const checks = [
            this.checkAPIConnectivity(),
            this.checkResourceLoading(),
            this.checkMemoryUsage(),
            this.checkNetworkLatency(),
            this.checkSecurityStatus()
        ];
        
        const results = await Promise.allSettled(checks);
        
        results.forEach((result, index) => {
            const checkNames = ['api', 'resources', 'memory', 'network', 'security'];
            const checkName = checkNames[index];
            
            if (result.status === 'fulfilled') {
                this.healthStatus.checks[checkName] = result.value;
            } else {
                this.healthStatus.checks[checkName] = {
                    status: 'unhealthy',
                    error: result.reason.message
                };
            }
        });
        
        // Determine overall health
        const unhealthyChecks = Object.values(this.healthStatus.checks)
            .filter(check => check.status === 'unhealthy');
        
        this.healthStatus.overall = unhealthyChecks.length === 0 ? 'healthy' : 'degraded';
        
        if (unhealthyChecks.length > 2) {
            this.healthStatus.overall = 'unhealthy';
        }
        
        this.sendMetrics('health_check', this.healthStatus);
    }

    // Check API Connectivity
    async checkAPIConnectivity() {
        try {
            const startTime = performance.now();
            const response = await fetch('/health', { 
                method: 'GET',
                cache: 'no-cache'
            });
            const endTime = performance.now();
            
            return {
                status: response.ok ? 'healthy' : 'unhealthy',
                responseTime: endTime - startTime,
                statusCode: response.status
            };
        } catch (error) {
            return {
                status: 'unhealthy',
                error: error.message
            };
        }
    }

    // Check Resource Loading
    checkResourceLoading() {
        const resources = performance.getEntriesByType('resource');
        const failedResources = resources.filter(r => r.transferSize === 0 && r.name.startsWith('http'));
        
        return {
            status: failedResources.length === 0 ? 'healthy' : 'degraded',
            totalResources: resources.length,
            failedResources: failedResources.length
        };
    }

    // Check Memory Usage
    checkMemoryUsage() {
        if (performance.memory) {
            const memory = performance.memory;
            const usedMemory = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
            
            return {
                status: usedMemory < 0.8 ? 'healthy' : 'degraded',
                usedMemoryMB: Math.round(memory.usedJSHeapSize / 1024 / 1024),
                totalMemoryMB: Math.round(memory.jsHeapSizeLimit / 1024 / 1024),
                utilization: Math.round(usedMemory * 100)
            };
        }
        
        return { status: 'unknown', message: 'Memory API not available' };
    }

    // Check Network Latency
    async checkNetworkLatency() {
        try {
            const startTime = performance.now();
            await fetch('/favicon.ico', { method: 'HEAD' });
            const endTime = performance.now();
            const latency = endTime - startTime;
            
            return {
                status: latency < 1000 ? 'healthy' : 'degraded',
                latency: Math.round(latency)
            };
        } catch (error) {
            return {
                status: 'unhealthy',
                error: error.message
            };
        }
    }

    // Check Security Status
    checkSecurityStatus() {
        const securityManager = window.securityManager;
        
        if (!securityManager) {
            return { status: 'unhealthy', error: 'Security manager not initialized' };
        }
        
        return {
            status: 'healthy',
            hasSession: !!securityManager.sessionToken,
            userRole: securityManager.userRole,
            csrfEnabled: !!securityManager.csrfToken
        };
    }

    // Metrics Collection
    setupMetricsCollection() {
        // Collect metrics every 30 seconds
        setInterval(() => {
            this.collectSystemMetrics();
        }, 30000);
    }

    // Collect System Metrics
    collectSystemMetrics() {
        const metrics = {
            timestamp: new Date().toISOString(),
            pageViews: this.metrics.pageViews,
            searchQueries: this.metrics.searchQueries,
            errors: this.metrics.errors,
            memoryUsage: this.checkMemoryUsage(),
            networkLatency: this.checkNetworkLatency(),
            performance: this.metrics.performance
        };
        
        this.sendMetrics('system', metrics);
    }

    // Initialize Reporting
    initializeReporting() {
        // Send metrics to monitoring endpoint
        this.metricsBuffer = [];
        this.flushInterval = 60000; // 1 minute
        
        setInterval(() => {
            this.flushMetrics();
        }, this.flushInterval);
    }

    // Send Metrics
    sendMetrics(type, data) {
        const metric = {
            type: type,
            data: data,
            timestamp: new Date().toISOString(),
            sessionId: window.securityManager?.sessionToken || 'anonymous'
        };
        
        this.metricsBuffer.push(metric);
        
        // Flush immediately for critical events
        if (type === 'error' || type === 'health_check') {
            this.flushMetrics();
        }
    }

    // Flush Metrics
    async flushMetrics() {
        if (this.metricsBuffer.length === 0) return;
        
        const metrics = [...this.metricsBuffer];
        this.metricsBuffer = [];
        
        try {
            await fetch('/api/monitoring/metrics', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': window.securityManager?.csrfToken
                },
                body: JSON.stringify({ metrics: metrics })
            });
        } catch (error) {
            console.error('Failed to send metrics:', error);
            // Re-add metrics to buffer on failure
            this.metricsBuffer.unshift(...metrics);
        }
    }

    // Evaluate Performance
    evaluatePerformance(metrics) {
        const issues = [];
        
        if (metrics.pageLoadTime > this.performanceThresholds.pageLoad) {
            issues.push('Page load time exceeds threshold');
        }
        
        if (metrics.domContentLoaded > this.performanceThresholds.pageLoad) {
            issues.push('DOM content load time exceeds threshold');
        }
        
        if (issues.length > 0) {
            this.logPerformanceIssue('PERFORMANCE_THRESHOLD_EXCEEDED', {
                issues: issues,
                metrics: metrics
            });
        }
    }

    // Log Performance Issue
    logPerformanceIssue(issue, data) {
        const performanceIssue = {
            issue: issue,
            data: data,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };
        
        this.sendMetrics('performance_issue', performanceIssue);
        
        if (location.hostname === 'localhost') {
            console.warn('⚠️ Performance issue detected:', performanceIssue);
        }
    }

    // Get Health Status
    getHealthStatus() {
        return this.healthStatus;
    }

    // Get Metrics Summary
    getMetricsSummary() {
        return {
            pageViews: this.metrics.pageViews,
            searchQueries: this.metrics.searchQueries,
            errors: this.metrics.errors,
            performance: this.metrics.performance,
            health: this.healthStatus
        };
    }
}

// Initialize Monitoring Manager
window.monitoringManager = new MonitoringManager();

// Export for global use
window.MonitoringManager = MonitoringManager;
