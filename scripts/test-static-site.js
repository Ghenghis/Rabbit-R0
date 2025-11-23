#!/usr/bin/env node

/**
 * Static Site Validation Tests
 * Rabbit R1 Hub - Production Readiness Validation
 */

const fs = require('fs');
const path = require('path');

class StaticSiteValidator {
    constructor() {
        this.projectRoot = __dirname;
        this.errors = [];
        this.warnings = [];
        this.passed = 0;
        this.total = 0;
    }

    // Run all validation tests
    async runAllTests() {
        console.log('🧪 Running Static Site Validation Tests...\n');
        
        this.testFileStructure();
        this.testHTMLSyntax();
        this.testJavaScriptSyntax();
        this.testCSSSyntax();
        this.testSecurityHeaders();
        this.testPerformanceOptimizations();
        this.testDocumentation();
        
        this.printResults();
        process.exit(this.errors.length > 0 ? 1 : 0);
    }

    // Test file structure
    testFileStructure() {
        console.log('📁 Testing file structure...');
        
        const requiredFiles = [
            'web/index.html',
            'js/app.js',
            'js/security.js',
            'js/monitoring.js',
            'js/config.js',
            'css/r1-style.css',
            'data/database.js',
            'docker/docker-compose.yml',
            'docker/Dockerfile',
            'package.json',
            '.env.example'
        ];
        
        requiredFiles.forEach(file => {
            this.total++;
            const filePath = path.join(this.projectRoot, '..', file);
            if (fs.existsSync(filePath)) {
                this.passed++;
                console.log(`  ✅ ${file}`);
            } else {
                this.errors.push(`Missing required file: ${file}`);
                console.log(`  ❌ ${file} - NOT FOUND`);
            }
        });
        
        console.log('');
    }

    // Test HTML syntax
    testHTMLSyntax() {
        console.log('📄 Testing HTML syntax...');
        
        const indexPath = path.join(this.projectRoot, '..', 'web/index.html');
        if (fs.existsSync(indexPath)) {
            const content = fs.readFileSync(indexPath, 'utf8');
            
            // Basic HTML structure checks
            this.total++;
            if (content.includes('<!DOCTYPE html>')) {
                this.passed++;
                console.log('  ✅ DOCTYPE declaration present');
            } else {
                this.errors.push('Missing DOCTYPE declaration');
                console.log('  ❌ DOCTYPE declaration missing');
            }
            
            this.total++;
            if (content.includes('<meta charset="UTF-8">')) {
                this.passed++;
                console.log('  ✅ UTF-8 charset meta tag present');
            } else {
                this.errors.push('Missing UTF-8 charset meta tag');
                console.log('  ❌ UTF-8 charset meta tag missing');
            }
            
            this.total++;
            if (content.includes('Content-Security-Policy')) {
                this.passed++;
                console.log('  ✅ CSP meta tag present');
            } else {
                this.warnings.push('CSP meta tag missing');
                console.log('  ⚠️ CSP meta tag missing');
            }
            
            // Check for script includes
            const requiredScripts = ['security.js', 'monitoring.js', 'app.js'];
            requiredScripts.forEach(script => {
                this.total++;
                if (content.includes(script)) {
                    this.passed++;
                    console.log(`  ✅ ${script} included`);
                } else {
                    this.errors.push(`Missing script include: ${script}`);
                    console.log(`  ❌ ${script} NOT included`);
                }
            });
        }
        
        console.log('');
    }

    // Test JavaScript syntax
    testJavaScriptSyntax() {
        console.log('📜 Testing JavaScript syntax...');
        
        const jsFiles = [
            'js/app.js',
            'js/security.js',
            'js/monitoring.js',
            'js/config.js'
        ];
        
        jsFiles.forEach(file => {
            const filePath = path.join(this.projectRoot, '..', file);
            if (fs.existsSync(filePath)) {
                try {
                    const content = fs.readFileSync(filePath, 'utf8');
                    
                    // Basic syntax validation
                    this.total++;
                    if (content.includes('class ') || content.includes('function ')) {
                        this.passed++;
                        console.log(`  ✅ ${file} - Valid structure`);
                    } else {
                        this.warnings.push(`${file} - No classes or functions found`);
                        console.log(`  ⚠️ ${file} - No classes or functions found`);
                    }
                    
                    // Check for error handling
                    this.total++;
                    if (content.includes('try') && content.includes('catch')) {
                        this.passed++;
                        console.log(`  ✅ ${file} - Error handling present`);
                    } else {
                        this.warnings.push(`${file} - Missing error handling`);
                        console.log(`  ⚠️ ${file} - Missing error handling`);
                    }
                    
                } catch (error) {
                    this.errors.push(`Error reading ${file}: ${error.message}`);
                    console.log(`  ❌ ${file} - READ ERROR`);
                }
            }
        });
        
        console.log('');
    }

    // Test CSS syntax
    testCSSSyntax() {
        console.log('🎨 Testing CSS syntax...');
        
        const cssPath = path.join(this.projectRoot, '..', 'css/style.css');
        if (fs.existsSync(cssPath)) {
            try {
                const content = fs.readFileSync(cssPath, 'utf8');
                
                this.total++;
                if (content.includes(':root')) {
                    this.passed++;
                    console.log('  ✅ CSS variables defined');
                } else {
                    this.warnings.push('CSS variables not defined');
                    console.log('  ⚠️ CSS variables not defined');
                }
                
                this.total++;
                if (content.includes('@media')) {
                    this.passed++;
                    console.log('  ✅ Responsive design present');
                } else {
                    this.warnings.push('Responsive design not implemented');
                    console.log('  ⚠️ Responsive design not implemented');
                }
                
            } catch (error) {
                this.errors.push(`Error reading CSS: ${error.message}`);
                console.log('  ❌ CSS file - READ ERROR');
            }
        }
        
        console.log('');
    }

    // Test security headers
    testSecurityHeaders() {
        console.log('🔒 Testing security configuration...');
        
        const indexPath = path.join(this.projectRoot, '..', 'web/index.html');
        if (fs.existsSync(indexPath)) {
            const content = fs.readFileSync(indexPath, 'utf8');
            
            const securityHeaders = [
                'X-Frame-Options',
                'X-Content-Type-Options',
                'X-XSS-Protection',
                'Content-Security-Policy'
            ];
            
            securityHeaders.forEach(header => {
                this.total++;
                if (content.includes(header)) {
                    this.passed++;
                    console.log(`  ✅ ${header} header present`);
                } else {
                    this.errors.push(`Missing security header: ${header}`);
                    console.log(`  ❌ ${header} header missing`);
                }
            });
        }
        
        console.log('');
    }

    // Test performance optimizations
    testPerformanceOptimizations() {
        console.log('⚡ Testing performance optimizations...');
        
        const indexPath = path.join(this.projectRoot, '..', 'web/index.html');
        if (fs.existsSync(indexPath)) {
            const content = fs.readFileSync(indexPath, 'utf8');
            
            this.total++;
            if (content.includes('monitoring.js')) {
                this.passed++;
                console.log('  ✅ Performance monitoring implemented');
            } else {
                this.warnings.push('Performance monitoring not implemented');
                console.log('  ⚠️ Performance monitoring not implemented');
            }
            
            this.total++;
            if (content.includes('ErrorBoundary')) {
                this.passed++;
                console.log('  ✅ Error boundary implemented');
            } else {
                this.warnings.push('Error boundary not implemented');
                console.log('  ⚠️ Error boundary not implemented');
            }
        }
        
        console.log('');
    }

    // Test documentation
    testDocumentation() {
        console.log('📚 Testing documentation...');
        
        const requiredDocs = [
            'README.md',
            'docs/blueprints/TECHNICAL_SPECIFICATION.md',
            'docs/blueprints/DEPLOYMENT.md',
            'docs/security/SECURITY.md',
            'docs/operations/RUNBOOK.md',
            'docs/testing/TESTING.md',
            'docs/performance/PERFORMANCE.md',
            'docs/blueprints/SLA.md',
            'docs/blueprints/ROADMAP.md',
            'diagrams/system-architecture.md'
        ];
        
        requiredDocs.forEach(doc => {
            this.total++;
            const docPath = path.join(this.projectRoot, '..', doc);
            if (fs.existsSync(docPath)) {
                this.passed++;
                console.log(`  ✅ ${doc}`);
            } else {
                this.warnings.push(`Missing documentation: ${doc}`);
                console.log(`  ⚠️ ${doc} - NOT FOUND`);
            }
        });
        
        console.log('');
    }

    // Print test results
    printResults() {
        console.log('📊 Test Results Summary:');
        console.log(`========================`);
        console.log(`Total Tests: ${this.total}`);
        console.log(`Passed: ${this.passed} ✅`);
        console.log(`Warnings: ${this.warnings.length} ⚠️`);
        console.log(`Errors: ${this.errors.length} ❌`);
        console.log('');
        
        if (this.errors.length > 0) {
            console.log('❌ ERRORS:');
            this.errors.forEach(error => console.log(`  - ${error}`));
            console.log('');
        }
        
        if (this.warnings.length > 0) {
            console.log('⚠️ WARNINGS:');
            this.warnings.forEach(warning => console.log(`  - ${warning}`));
            console.log('');
        }
        
        if (this.errors.length === 0) {
            console.log('🎉 All critical tests passed! Static site is production-ready.');
        } else {
            console.log('🚨 Critical issues found. Please fix errors before deployment.');
        }
    }
}

// Run validation
if (require.main === module) {
    const validator = new StaticSiteValidator();
    validator.runAllTests().catch(console.error);
}

module.exports = StaticSiteValidator;
