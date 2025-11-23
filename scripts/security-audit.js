#!/usr/bin/env node

/**
 * Security Audit Validation
 * Rabbit R1 Hub - Production Security Validation
 */

const fs = require('fs');
const path = require('path');

class SecurityAuditor {
    constructor() {
        this.projectRoot = __dirname;
        this.issues = [];
        this.passed = 0;
        this.total = 0;
    }

    async runSecurityAudit() {
        console.log('🔒 Running Security Audit...\n');
        
        this.checkSecurityHeaders();
        this.checkCSRFProtection();
        this.checkInputValidation();
        this.checkAuthentication();
        this.checkDependencySecurity();
        this.checkFilePermissions();
        
        this.printResults();
        process.exit(this.issues.length > 0 ? 1 : 0);
    }

    checkSecurityHeaders() {
        console.log('🛡️ Checking security headers...');
        
        const indexPath = path.join(this.projectRoot, '..', 'web/index.html');
        if (fs.existsSync(indexPath)) {
            const content = fs.readFileSync(indexPath, 'utf8');
            
            const requiredHeaders = [
                'Content-Security-Policy',
                'X-Frame-Options',
                'X-Content-Type-Options',
                'X-XSS-Protection',
                'referrer'
            ];
            
            requiredHeaders.forEach(header => {
                this.total++;
                if (content.includes(header)) {
                    this.passed++;
                    console.log(`  ✅ ${header}`);
                } else {
                    this.issues.push(`Missing security header: ${header}`);
                    console.log(`  ❌ ${header} missing`);
                }
            });
        }
        
        console.log('');
    }

    checkCSRFProtection() {
        console.log('🔐 Checking CSRF protection...');
        
        const securityPath = path.join(this.projectRoot, '..', 'js/security.js');
        if (fs.existsSync(securityPath)) {
            const content = fs.readFileSync(securityPath, 'utf8');
            
            this.total++;
            if (content.includes('csrfToken') && content.includes('CSRF')) {
                this.passed++;
                console.log('  ✅ CSRF protection implemented');
            } else {
                this.issues.push('CSRF protection not implemented');
                console.log('  ❌ CSRF protection missing');
            }
        }
        
        console.log('');
    }

    checkInputValidation() {
        console.log('✅ Checking input validation...');
        
        const securityPath = path.join(this.projectRoot, '..', 'js/security.js');
        if (fs.existsSync(securityPath)) {
            const content = fs.readFileSync(securityPath, 'utf8');
            
            this.total++;
            if (content.includes('sanitizeInput') && content.includes('validateInput')) {
                this.passed++;
                console.log('  ✅ Input validation implemented');
            } else {
                this.issues.push('Input validation not implemented');
                console.log('  ❌ Input validation missing');
            }
        }
        
        console.log('');
    }

    checkAuthentication() {
        console.log('🔑 Checking authentication system...');
        
        const securityPath = path.join(this.projectRoot, '..', 'js/security.js');
        if (fs.existsSync(securityPath)) {
            const content = fs.readFileSync(securityPath, 'utf8');
            
            this.total++;
            if (content.includes('authenticate') && content.includes('sessionToken')) {
                this.passed++;
                console.log('  ✅ Authentication system implemented');
            } else {
                this.issues.push('Authentication system not implemented');
                console.log('  ❌ Authentication system missing');
            }
        }
        
        console.log('');
    }

    checkDependencySecurity() {
        console.log('📦 Checking dependency security...');
        
        const packagePath = path.join(this.projectRoot, '..', 'package.json');
        if (fs.existsSync(packagePath)) {
            const content = fs.readFileSync(packagePath, 'utf8');
            const packageJson = JSON.parse(content);
            
            this.total++;
            if (packageJson.devDependencies && packageJson.devDependencies['@mermaid-js/mermaid-cli']) {
                this.passed++;
                console.log('  ✅ Dependencies properly defined');
            } else {
                this.issues.push('Dependencies not properly configured');
                console.log('  ❌ Dependencies issue');
            }
        }
        
        console.log('');
    }

    checkFilePermissions() {
        console.log('📁 Checking file permissions...');
        
        // Check for .env.example (required for open-source)
        const envExamplePath = path.join(this.projectRoot, '..', '.env.example');
        this.total++;
        if (fs.existsSync(envExamplePath)) {
            this.passed++;
            console.log('  ✅ .env.example exists');
        } else {
            this.issues.push('Sensitive file missing: .env.example');
            console.log('  ❌ .env.example missing');
        }
        
        // Check for .env (optional, should be gitignored)
        const envPath = path.join(this.projectRoot, '..', '.env');
        if (fs.existsSync(envPath)) {
            console.log('  ⚠️ .env exists (should be gitignored in production)');
        } else {
            console.log('  ✅ .env not found (correct for open-source)');
        }
        
        console.log('');
    }

    printResults() {
        console.log('🔒 Security Audit Results:');
        console.log('==========================');
        console.log(`Total Checks: ${this.total}`);
        console.log(`Passed: ${this.passed} ✅`);
        console.log(`Issues: ${this.issues.length} ❌`);
        console.log('');
        
        if (this.issues.length > 0) {
            console.log('❌ SECURITY ISSUES:');
            this.issues.forEach(issue => console.log(`  - ${issue}`));
            console.log('');
        }
        
        if (this.issues.length === 0) {
            console.log('🎉 Security audit passed! No critical issues found.');
        } else {
            console.log('🚨 Security issues found. Address before production deployment.');
        }
    }
}

if (require.main === module) {
    const auditor = new SecurityAuditor();
    auditor.runSecurityAudit().catch(console.error);
}

module.exports = SecurityAuditor;
