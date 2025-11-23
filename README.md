# 🐰 Rabbit R1 Hub

[![Version](https://img.shields.io/badge/version-2.3.0-orange.svg)](https://github.com/Ghenghis/Rabbit-R0)
[![Projects](https://img.shields.io/badge/projects-357-green.svg)](https://github.com/Ghenghis/Rabbit-R0)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](docs/LICENSE)
[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](docker/)
[![Build Status](https://github.com/Ghenghis/Rabbit-R0/workflows/CI/badge.svg)](.github/.workflows/ci.yml)

The ultimate resource center for Rabbit R1 device enthusiasts. Features a perfect 1:1 recreation of the R1's distinctive interface while providing access to 350+ projects, mods, exploits, and community resources.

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
# Using Docker Compose (recommended)
cd docker
docker-compose up -d

# Access at http://localhost:3000
```

## 📁 Project Structure

```
Rabbit-R0/
├── 📁 web/                     # Main web application
│   ├── index.html             # Main application entry point
│   └── package.json           # Web dependencies
├── 📁 js/                      # JavaScript modules
│   └── app.js                  # Application logic
├── 📁 css/                     # Stylesheets
│   └── r1-style.css           # R1-specific styling
├── 📁 data/                    # Data files
│   ├── database.js            # 357 projects database
│   └── projects.json          # Project data
├── 📁 scripts/                 # Utility scripts
│   ├── run.ps1                 # Windows startup script
│   ├── run.sh                  # Linux/Mac startup script
│   └── setup-rabbit-r1-project.ps1 # Setup script
├── 📁 docker/                  # Docker configuration
│   ├── Dockerfile              # Container definition
│   ├── docker-compose.yml      # Multi-service setup
│   └── nginx.conf              # Web server config
├── 📁 docs/                    # Documentation
│   ├── API_SPEC.md            # API documentation
│   ├── ARCHITECTURE.md        # System design
│   ├── CONTRIBUTING.md        # Contribution guide
│   ├── CHANGELOG.md           # Version history
│   ├── LICENSE                # MIT License
│   └── README.md              # Detailed documentation
├── 📁 tests/                   # Test files
├── 📁 assets/                  # Static assets
├── 📁 .github/                 # GitHub configuration
│   ├── .workflows/            # CI/CD workflows
│   ├── ISSUE_TEMPLATE/        # Issue templates
│   └── PULL_REQUEST_TEMPLATE.md # PR template
└── 📄 README.md               # This file
```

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

This project is licensed under the MIT License - see the [docs/LICENSE](docs/LICENSE) file for details.

## 📚 Documentation

- [📖 Detailed Documentation](docs/README.md)
- [🏗️ Architecture Overview](docs/ARCHITECTURE.md)
- [📡 API Specification](docs/API_SPEC.md)
- [📝 Changelog](docs/CHANGELOG.md)
- [🔄 Migration Guide](MIGRATION.md)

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
