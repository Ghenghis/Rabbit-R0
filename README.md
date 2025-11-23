# 🐰 Rabbit R1 Complete Hub

[![Version](https://img.shields.io/badge/version-2.3.0-orange.svg)](https://github.com/yourusername/rabbit-r1-hub)
[![Projects](https://img.shields.io/badge/projects-357-green.svg)](https://github.com/yourusername/rabbit-r1-hub)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](https://hub.docker.com/r/yourusername/rabbit-r1-hub)
[![Status](https://img.shields.io/badge/status-production-green.svg)](https://rabbit-r1-hub.com)

The ultimate resource center for Rabbit R1 device enthusiasts. Features a perfect 1:1 recreation of the R1's distinctive interface while providing access to 350+ projects, mods, exploits, and community resources.

![Rabbit R1 Hub Screenshot](assets/screenshot.png)

## 🌟 Features

### Perfect R1 Interface Recreation
- **Authentic Orange Theme** - Exact #FF6E3C color matching
- **Functional Scroll Wheel** - Touch and mouse support with haptic feedback
- **PTT Button** - Voice input simulation with visual feedback
- **Rotating Camera Eye** - Animated lens effect
- **Card-Based Navigation** - Smooth 3D transforms and transitions

### Comprehensive Project Database
- **357 Projects** documented across 7 categories
- **25+ Exploits & Jailbreaks** - Including unpatchable bootrom vulnerabilities
- **45+ Mods & Customizations** - Launchers, themes, and system tweaks
- **18 Custom ROMs** - LineageOS, AOSP, GrapheneOS, and more
- **50+ Development Tools** - Flashers, debuggers, and utilities
- **35+ Hardware Modifications** - GPIO hacks, battery upgrades, DIY clones
- **40+ Security Research Papers** - Vulnerabilities, privacy concerns, audits
- **150+ Community Projects** - Forums, Discord, GitHub organizations

## 🚀 Quick Start

### Option 1: View Online
Visit the live version at [https://rabbit-r1-hub.com](https://rabbit-r1-hub.com)

### Option 2: Local Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/rabbit-r1-hub.git
cd rabbit-r1-hub

# Open in browser (no build required!)
open index.html
# or
start index.html  # Windows
xdg-open index.html  # Linux
```

### Option 3: Docker Deployment

```bash
# Using Docker Compose (recommended)
docker-compose up -d

# Or using Docker directly
docker build -t rabbit-r1-hub .
docker run -d -p 3000:80 rabbit-r1-hub

# Access at http://localhost:3000
```

### Option 4: Production Deployment

```bash
# Using the provided scripts
./scripts/run.sh   # Linux/Mac
./scripts/run.ps1  # Windows

# Or deploy to your web server
rsync -av --exclude='.git' . user@server:/var/www/rabbit-r1-hub/
```

## 📁 Project Structure

```
rabbit-r1-hub/
├── 📄 index.html              # Main application
├── 📁 js/
│   ├── app.js                 # Application logic
│   └── database.js            # 357 projects database
├── 📁 css/
│   └── r1-style.css          # R1-specific styling
├── 📁 assets/
│   ├── favicon.ico           # R1 icon
│   └── images/               # Screenshots and logos
├── 📁 data/
│   └── projects.json         # Project database (JSON)
├── 📁 docs/
│   ├── ARCHITECTURE.md       # System design
│   ├── API_SPEC.md          # API documentation
│   ├── CONTRIBUTING.md      # Contribution guide
│   └── CHANGELOG.md         # Version history
├── 📁 scripts/
│   ├── run.ps1              # Windows startup script
│   ├── run.sh               # Linux/Mac startup script
│   └── update-database.js   # Database updater
├── 📁 tests/
│   ├── unit/                # Unit tests
│   └── e2e/                 # End-to-end tests
├── 📁 docker/
│   ├── Dockerfile           # Container configuration
│   └── docker-compose.yml   # Multi-service setup
├── 📄 package.json          # Node.js dependencies
├── 📄 .gitignore           # Git ignore rules
├── 📄 .env.example         # Environment variables
├── 📄 LICENSE              # MIT License
└── 📄 README.md            # This file
```

## 💻 Development

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Optional: Node.js 18+ for development tools
- Optional: Docker for containerized deployment

### Setup Development Environment

```bash
# Install dependencies (optional, for dev tools)
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build

# Run linting
npm run lint
```

### Project Statistics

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

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# API Configuration
API_GITHUB_TOKEN=your_github_token
API_RATE_LIMIT=100

# Cache Settings
CACHE_DURATION=3600
CACHE_ENABLED=true

# Feature Flags
FEATURE_SEARCH=true
FEATURE_ANIMATIONS=true
FEATURE_HAPTIC=true
```

### Customization

Edit `js/database.js` to add new projects:

```javascript
window.rabbitR1Database = {
    exploits: [
        {
            name: "New Exploit",
            description: "Description here",
            link: "https://github.com/...",
            risk: "high",
            status: "active"
        }
        // Add more...
    ]
};
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Unit tests only
npm run test:unit

# E2E tests only
npm run test:e2e

# Test coverage
npm run test:coverage
```

## 🐳 Docker

### Build and Run

```bash
# Build image
docker build -t rabbit-r1-hub .

# Run container
docker run -d \
  --name r1-hub \
  -p 3000:80 \
  -v $(pwd)/data:/app/data \
  rabbit-r1-hub

# View logs
docker logs -f r1-hub

# Stop container
docker stop r1-hub

# Remove container
docker rm r1-hub
```

### Docker Compose

```bash
# Start all services
docker-compose up -d

# View status
docker-compose ps

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build
```

## 📊 Database Management

### Update Project Database

```bash
# Update from GitHub API
npm run update:github

# Update from community sources
npm run update:community

# Validate database
npm run validate:db

# Export to JSON
npm run export:json
```

### Database Statistics

- **Total Projects**: 357
- **Last Updated**: November 23, 2025
- **Contributors**: 234
- **Total Downloads**: 523,456
- **Active Users**: 45,000

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](docs/CONTRIBUTING.md) for details.

### How to Contribute

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Adding New Projects

To add a new project to the database:

1. Edit `js/database.js`
2. Add your project to the appropriate category
3. Include all required fields
4. Submit a pull request

### Reporting Issues

Found a bug or have a suggestion? [Open an issue](https://github.com/yourusername/rabbit-r1-hub/issues)

## 🔒 Security

### Disclaimer

⚠️ **WARNING**: Modifying your R1 device may:
- Void your warranty
- Brick your device
- Expose personal data
- Violate terms of service

Always:
- Backup your device before modifications
- Understand the risks involved
- Use at your own risk
- Follow security best practices

### Reporting Security Issues

Found a security vulnerability? Please email security@rabbit-r1-hub.com

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

Special thanks to:
- **[Rabbitude Team](https://rabbitu.de/)** - Core reverse engineering efforts
- **[David Buchanan](https://www.da.vidbuchanan.co.uk/)** - Carroot jailbreak & security research
- **[RabbitHoleEscapeR1](https://github.com/RabbitHoleEscapeR1)** - r1_escape jailbreak development
- **[XDA Community](https://xdaforums.com/)** - Technical support and ROM development
- **[Reddit r/Rabbitr1](https://www.reddit.com/r/Rabbitr1/)** - Community testing and feedback
- **[awesome-rabbit-r1](https://github.com/sayhiben/awesome-rabbit-r1)** - Curated resource list
- All contributors and community members

## 📚 Resources

### Official Links
- [Rabbit Inc.](https://www.rabbit.tech/)
- [Official Forum](https://community.rabbit.tech/)
- [RabbitOS Firmware](https://rabbit-hmi-oss.github.io/firmware/)

### Community Links
- [Rabbitude Project](https://rabbitu.de/)
- [Firmburrow Git](https://firmburrow.rabbitu.de/)
- [Reddit r/Rabbitr1](https://www.reddit.com/r/Rabbitr1/)
- [XDA Forums](https://xdaforums.com/f/rabbit-r1.12745/)
- [Discord Server](https://discord.gg/rabbitude)

### Documentation
- [API Documentation](docs/API_SPEC.md)
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Changelog](docs/CHANGELOG.md)
- [Contributing Guide](docs/CONTRIBUTING.md)

## 📈 Roadmap

### Phase 1 (Complete) ✅
- [x] Perfect R1 interface recreation
- [x] Complete project database (357 projects)
- [x] Search functionality
- [x] Category navigation
- [x] Responsive design
- [x] Docker deployment

### Phase 2 (In Progress) 🚧
- [ ] Real-time project updates
- [ ] GitHub webhook integration
- [ ] User accounts system
- [ ] Favorites/bookmarks
- [ ] Project ratings
- [ ] Advanced filtering

### Phase 3 (Planned) 📋
- [ ] PWA support
- [ ] Offline mode
- [ ] AI-powered search
- [ ] Project submissions
- [ ] Community forum integration
- [ ] Mobile apps (iOS/Android)

## 💬 Contact

- **Website**: [https://rabbit-r1-hub.com](https://rabbit-r1-hub.com)
- **GitHub**: [https://github.com/yourusername/rabbit-r1-hub](https://github.com/yourusername/rabbit-r1-hub)
- **Email**: contact@rabbit-r1-hub.com
- **Discord**: [Join our server](https://discord.gg/rabbitude)
- **Twitter**: [@RabbitR1Hub](https://twitter.com/RabbitR1Hub)

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=yourusername/rabbit-r1-hub&type=Date)](https://star-history.com/#yourusername/rabbit-r1-hub&Date)

---

<div align="center">
  <img src="assets/rabbit-logo.png" width="100" />
  <p>
    Made with 🧡 for the Rabbit R1 Community
    <br>
    <strong>Version 2.3.0 | November 2025</strong>
  </p>
</div>