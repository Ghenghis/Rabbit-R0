# 🐰 Rabbit R1 Hub

[![Version](https://img.shields.io/badge/version-2.4.0-orange.svg)](https://github.com/Ghenghis/Rabbit-R0)
[![Projects](https://img.shields.io/badge/projects-357-green.svg)](https://github.com/Ghenghis/Rabbit-R0)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](docs/LICENSE)
[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](docker/)
[![Free](https://img.shields.io/badge/free%2Fopen--source-brightgreen.svg)](https://github.com/Ghenghis/Rabbit-R0#free-open-source-compliance)

A comprehensive resource center for Rabbit R1 device enthusiasts. Features a perfect 1:1 recreation of the R1's distinctive interface while providing access to 357 projects, mods, exploits, and community resources.

## 🚀 Quick Start

### Option 1: View Online
Visit the live version at [https://rabbit-r1-hub.com](https://rabbit-r1-hub.com)

### Option 2: Local Development

```bash
# Clone the repository
git clone https://github.com/Ghenghis/Rabbit-R0.git
cd Rabbit-R0

# Open in browser (no build required!)
open web/index.html
# or
start web/index.html  # Windows
xdg-open web/index.html  # Linux
```

### Option 3: Docker Deployment

```bash
# Using Docker Compose
cd docker
docker-compose up -d

# Access at http://localhost:3000
```

## 📁 Project Structure

```
Rabbit-R0/
├── 📁 web/                     # Main web application
│   └── index.html             # Main application entry point
├── 📁 js/                      # JavaScript modules
│   ├── app.js                  # Core application logic
│   ├── security.js             # Security management system
│   ├── monitoring.js           # Performance monitoring system
│   └── config.js               # Configuration management
├── 📁 css/                     # Stylesheets
│   └── r1-style.css           # R1-specific styling
├── 📁 data/                    # Data files
│   └── database.js             # Project database (357 projects)
├── 📁 docker/                   # Docker infrastructure
│   ├── docker-compose.yml      # Multi-service orchestration
│   ├── Dockerfile              # Application container
│   └── nginx/                  # Nginx configuration
│       ├── nginx.conf          # Main nginx config
│       └── security.conf       # Security headers configuration
├── 📁 scripts/                  # Automation scripts
│   ├── backup.sh               # Backup procedures
│   ├── test-static-site.js     # Validation testing
│   ├── security-audit.js       # Security compliance
│   ├── performance-test.js     # Performance testing
│   ├── disaster-recovery-test.js # Disaster recovery testing
│   ├── generate-diagrams.js    # Diagram generation
│   ├── run.ps1                 # Windows startup script
│   ├── run.sh                  # Linux/Mac startup script
│   └── setup-rabbit-r1-project.ps1 # Setup script
├── 📁 docs/                     # Documentation
│   ├── blueprints/             # Technical specifications
│   ├── security/               # Security documentation
│   ├── operations/             # Operations documentation
│   ├── testing/                # Testing documentation
│   ├── performance/            # Performance documentation
│   ├── compliance/             # Compliance documentation
│   ├── adr/                    # Architecture decision records
│   ├── API_SPEC.md             # API documentation
│   ├── ARCHITECTURE.md         # Architecture documentation
│   ├── CHANGELOG.md            # Change log
│   ├── CONTRIBUTING.md         # Contributing guidelines
│   └── README.md               # Documentation README
├── 📁 diagrams/                 # Visual documentation
│   ├── system-architecture.md  # Architecture diagrams
│   └── images/                 # Generated SVG images
├── 📁 config/                   # Configuration files
│   └── environments.yml        # Environment settings
├── 📁 assets/                   # Static assets
├── 📁 .github/                  # GitHub workflows
│   └── .workflows/
│       └── ci.yml              # CI/CD pipeline
├── 📄 .env.example             # Environment variables template
├── 📄 package.json             # NPM configuration
├── 📄 .gitignore               # Git ignore file
├── 📄 README.md                # This file
├── 📄 PRODUCTION_READINESS_AUDIT.md  # Production audit
└── 📄 MIGRATION.md             # Migration guide

### Option 3: Testing & Validation

```bash
# Run validation tests
npm test                    # Static site validation
npm run security:audit      # Security compliance check
npm run docker:test         # Docker deployment test
npm run backup:create       # Backup procedures test
```

## 📁 Project Structure

```
Rabbit-R0/
├── 📁 web/                     # Main web application
│   └── index.html             # Main application entry point
├── 📁 js/                      # JavaScript modules
│   ├── app.js                  # Core application logic
│   ├── security.js             # Security management system
│   ├── monitoring.js           # Performance monitoring system
│   └── config.js               # Configuration management
├── 📁 css/                     # Stylesheets
│   └── r1-style.css           # R1-specific styling
├── 📁 data/                    # Data files
│   └── database.js             # Project database
├── 📁 docker/                   # Docker infrastructure
│   ├── docker-compose.yml      # Multi-service orchestration
│   ├── Dockerfile              # Application container
│   └── nginx/                  # Nginx configuration
│       ├── nginx.conf          # Main nginx config
│       └── security.conf       # Security headers configuration
├── 📁 scripts/                  # Automation scripts
│   ├── backup.sh               # Backup procedures
│   ├── test-static-site.js     # Validation testing
│   ├── security-audit.js       # Security compliance
│   ├── performance-test.js     # Performance testing
│   ├── disaster-recovery-test.js # Disaster recovery testing
│   └── generate-diagrams.js    # Diagram generation
├── 📁 docs/                     # Documentation
│   ├── blueprints/             # Technical specifications
│   ├── security/               # Security documentation
│   ├── operations/             # Operations documentation
│   ├── testing/                # Testing documentation
│   ├── performance/            # Performance documentation
│   ├── compliance/             # Compliance documentation
│   └── adr-*.md               # Architecture decision records
├── 📁 diagrams/                 # Visual documentation
│   ├── system-architecture.md  # Architecture diagrams
│   └── images/                 # Generated SVG images
├── 📁 config/                   # Configuration files
│   └── environments.yml        # Environment settings
├── 📁 assets/                   # Static assets
├── 📁 .github/                  # GitHub workflows
│   └── .workflows/
│       └── ci.yml              # CI/CD pipeline
├── 📄 .env.example             # Environment variables template
├── 📄 package.json             # NPM configuration
├── 📄 .gitignore               # Git ignore file
├── 📄 README.md                # This file
├── 📄 PRODUCTION_READINESS_AUDIT.md  # Production audit
└── 📄 MIGRATION.md             # Migration guide

## ⚙️ Configuration

### Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit with your production values
nano .env
```

### Available Scripts

```bash
# Development
npm start                    # Start local server on port 8080
npm dev                      # Start local server on port 3000

# Testing & Validation
npm test                    # Run static site validation
npm run security:audit      # Run security compliance check
npm run docker:test         # Test Docker deployment
npm run backup:create       # Test backup procedures

# Build & Documentation
npm run build               # Generate diagrams and optimize images
npm run generate-diagrams   # Generate SVG diagrams from Mermaid
npm run preview             # Preview documentation
```

### Docker Deployment

```bash
# Deploy with Docker Compose
cd docker
docker-compose up -d

# Access services:
# - Main App: http://localhost:3000
# - Redis: localhost:6379
```

## 📋 Available Modules

### Security System (`js/security.js`)
- CSRF token generation and validation
- Session management with timeout
- Input sanitization and XSS prevention
- Authentication and authorization framework
- Security event logging and monitoring

### Monitoring System (`js/monitoring.js`)
- Core Web Vitals tracking (LCP, FID, CLS)
- Performance metrics collection
- Health check endpoints (/health)
- Error tracking and reporting
- User analytics and behavior tracking

### Configuration System (`js/config.js`)
- Environment-specific settings (dev/staging/prod)
- Secure secrets management
- Feature flag management
- Runtime configuration updates

## 💻 Development

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Optional: Node.js 18+ for development tools
- Optional: Docker for containerized deployment

### Setup Development Environment

```bash
# Install dependencies (optional, for dev tools)
cd web && npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## 🐳 Docker

### Build and Run

```bash
# Build image
cd docker && docker build -t rabbit-r1-hub .

# Run container
docker run -d \
  --name r1-hub \
  -p 3000:80 \
  rabbit-r1-hub
```

## 📊 Project Statistics

| Category | Count | Status |
|----------|-------|--------|
| Exploits & Jailbreaks | 25+ | ✅ Active |
| Mods & Customizations | 45+ | ✅ Active |
| Custom ROMs | 18 | ✅ Active |
| Development Tools | 50+ | ✅ Active |
| Hardware Mods | 35+ | ⚠️ Advanced |
| Security Research | 40+ | 📊 Ongoing |
| Community Projects | 150+ | 🚀 Growing |
| **Total Projects** | **357** | **Production** |

## 🤝 Contributing

We welcome contributions! Please see [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](docs/LICENSE) file for details.

## 📚 Documentation

- [📖 Detailed Documentation](docs/README.md)
- [🏗️ Architecture Overview](docs/ARCHITECTURE.md)
- [📡 API Specification](docs/API_SPEC.md)
- [📝 Changelog](docs/CHANGELOG.md)
- [🔄 Migration Guide](MIGRATION.md)

## 🆓 Free/Open-Source Compliance

This project is **100% free and open-source** for single private use with no paid services required.

### Core Stack (All Free/Open-Source)
- **Web Server**: Nginx (Alpine Linux)
- **Cache Layer**: Redis (Alpine Linux)
- **Containerization**: Docker & Docker Compose
- **Build Tools**: Node.js 16+, Python 3
- **Diagram Generation**: Mermaid CLI (MIT License)
- **Image Optimization**: SVGO (MIT License)

### External Free Dependencies
- **Google Fonts**: Free CDN for typography (optional - can be self-hosted)
- **GitHub API**: Free tier for project metadata
- **jsDelivr CDN**: Free CDN for JavaScript libraries

### Optional Components
- **SMTP Email**: Optional alert system (not required for core functionality)
- **Redis Cache**: Optional performance enhancement (can run without Redis)

### No Paid Services Required
- ❌ No cloud storage fees
- ❌ No monitoring service costs
- ❌ No CDN subscription needed
- ❌ No database licensing
- ❌ No authentication service fees

## 🙏 Acknowledgments

Special thanks to:
- **[Rabbitude Team](https://rabbitu.de/)** - Core reverse engineering efforts
- **[David Buchanan](https://www.da.vidbuchanan.co.uk/)** - Carroot jailbreak & security research
- **[RabbitHoleEscapeR1](https://github.com/RabbitHoleEscapeR1)** - r1_escape jailbreak development
- All contributors and community members

---

<div align="center">
  <p>
    Made with 🧡 for the Rabbit R1 Community
    <br>
    <strong>Version 2.3.0 | November 2025</strong>
  </p>
</div>
