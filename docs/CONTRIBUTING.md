# 🤝 Contributing to Rabbit R1 Hub

Thank you for your interest in contributing to the Rabbit R1 Hub! This document provides guidelines and instructions for contributing to the project.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Adding Projects](#adding-projects)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Documentation](#documentation)
- [Community](#community)

---

## Code of Conduct

### Our Pledge
We pledge to make participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards

**Examples of behavior that contributes to a positive environment:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Examples of unacceptable behavior:**
- Trolling, insulting/derogatory comments, and personal attacks
- Public or private harassment
- Publishing others' private information without permission
- Other conduct which could reasonably be considered inappropriate

### Enforcement
Instances of abusive, harassing, or otherwise unacceptable behavior may be reported by contacting the project team at conduct@rabbit-r1-hub.com. All complaints will be reviewed and investigated promptly and fairly.

---

## How to Contribute

### Ways to Contribute

1. **Add New Projects**
   - Submit new exploits, mods, ROMs, tools, or research
   - Update existing project information
   - Fix broken links

2. **Improve Documentation**
   - Fix typos and grammatical errors
   - Add missing documentation
   - Translate documentation

3. **Report Bugs**
   - Create detailed bug reports
   - Provide reproduction steps
   - Include system information

4. **Suggest Features**
   - Propose new features
   - Improve existing features
   - Enhance user experience

5. **Write Code**
   - Fix bugs
   - Implement new features
   - Optimize performance
   - Improve security

---

## Development Setup

### Prerequisites

```bash
# Required
- Node.js 18+ and npm 9+
- Git 2.30+
- Modern web browser

# Optional
- Docker 24+
- Python 3.9+ (for scripts)
- VS Code or similar editor
```

### Local Development

1. **Fork the Repository**
   ```bash
   # Click "Fork" button on GitHub
   # Then clone your fork
   git clone https://github.com/YOUR_USERNAME/rabbit-r1-hub.git
   cd rabbit-r1-hub
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   # Opens http://localhost:3000
   ```

5. **Run Tests**
   ```bash
   npm test
   ```

6. **Build for Production**
   ```bash
   npm run build
   ```

### Docker Development

```bash
# Build and run with Docker
docker-compose up -d

# Watch logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## Project Structure

```
rabbit-r1-hub/
├── index.html              # Main HTML file
├── js/
│   ├── app.js             # Application logic
│   └── database.js        # Project database
├── css/
│   └── r1-style.css       # Styles
├── data/
│   └── projects.json      # Project data
├── docs/                  # Documentation
├── scripts/               # Utility scripts
├── tests/                 # Test files
└── docker/               # Docker configs
```

---

## Adding Projects

### Project Categories

Projects must fit into one of these categories:
- **exploits**: Jailbreaks and vulnerabilities
- **mods**: Modifications and customizations
- **roms**: Custom ROMs and operating systems
- **tools**: Development and utility tools
- **hardware**: Hardware modifications
- **research**: Security research and analysis
- **community**: Community resources and forums

### Project Format

Edit `js/database.js` and add your project to the appropriate category:

```javascript
{
    name: "Project Name",           // Required: Concise project name
    description: "Description",     // Required: Clear description (50-200 chars)
    link: "https://...",            // Required: Valid URL to project
    author: "Author Name",          // Required: Creator/maintainer
    version: "1.0.0",              // Optional: Semantic version
    
    // Category-specific fields
    
    // For exploits:
    risk: "low|medium|high|critical",
    status: "active|patched|experimental",
    dateDiscovered: "2025-01-15",
    
    // For mods:
    type: "launcher|framework|utility",
    compatibility: "Android 13+",
    downloads: 1000,
    
    // For ROMs:
    android: "14",
    buildDate: "2025-11-20",
    maintainer: "Team Name",
    
    // For tools:
    platform: "Python|Windows|Linux|Web",
    category: "debugging|flashing|analysis",
    
    // For hardware:
    difficulty: "easy|medium|advanced|expert",
    tools: "Required tools list",
    estimatedTime: "2 hours",
    
    // For research:
    date: "2025-11-15",
    type: "security|privacy|technical",
    impact: "low|medium|high|critical",
    
    // For community:
    type: "forum|discord|repository",
    members: "1000+",
    platform: "Discord|Reddit|GitHub",
    activity: "Daily|Weekly|Real-time"
}
```

### Validation Checklist

Before submitting a new project, ensure:
- [ ] Project is functional and accessible
- [ ] Link is valid and not broken
- [ ] Description is clear and accurate
- [ ] Author attribution is correct
- [ ] Version information is up-to-date
- [ ] Category placement is appropriate
- [ ] No duplicate entries exist
- [ ] Content follows legal guidelines
- [ ] No malicious or harmful content

---

## Coding Standards

### JavaScript

```javascript
// Use ES6+ features
const projectName = 'Rabbit R1 Hub';
let currentCategory = 'overview';

// Use arrow functions for callbacks
projects.forEach(project => {
    console.log(project.name);
});

// Use async/await for promises
async function fetchData() {
    try {
        const response = await fetch(url);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error:', error);
    }
}

// Use meaningful variable names
const userSearchQuery = 'exploit';  // Good
const q = 'exploit';                // Avoid

// Add JSDoc comments
/**
 * Searches projects by query
 * @param {string} query - Search query
 * @param {string} category - Category filter
 * @returns {Array} Matching projects
 */
function searchProjects(query, category) {
    // Implementation
}
```

### CSS

```css
/* Use CSS variables for theming */
:root {
    --r1-orange: #FF6E3C;
    --r1-black: #1A1A1A;
}

/* Use BEM naming convention */
.card { }
.card__title { }
.card__content { }
.card--active { }

/* Mobile-first responsive design */
.container {
    width: 100%;
}

@media (min-width: 768px) {
    .container {
        max-width: 750px;
    }
}

/* Organize by component */
/* === Card Component === */
.card { }
.card__title { }

/* === Navigation Component === */
.nav { }
.nav__item { }
```

### HTML

```html
<!-- Use semantic HTML -->
<header>
    <nav aria-label="Main navigation">
        <!-- Navigation -->
    </nav>
</header>

<main>
    <article>
        <h1>Title</h1>
        <section>
            <!-- Content -->
        </section>
    </article>
</main>

<!-- Add accessibility attributes -->
<button 
    aria-label="Search projects"
    aria-pressed="false"
    role="button">
    Search
</button>

<!-- Use data attributes for JavaScript hooks -->
<div data-category="exploits" data-id="123">
    <!-- Content -->
</div>
```

---

## Testing Guidelines

### Unit Tests

```javascript
// tests/unit/search.test.js
describe('Search Function', () => {
    test('should return matching projects', () => {
        const projects = [
            { name: 'Test Project', description: 'A test' },
            { name: 'Another', description: 'Different' }
        ];
        
        const results = searchProjects('test', projects);
        expect(results).toHaveLength(1);
        expect(results[0].name).toBe('Test Project');
    });
    
    test('should handle empty query', () => {
        const results = searchProjects('', projects);
        expect(results).toHaveLength(0);
    });
});
```

### E2E Tests

```javascript
// tests/e2e/navigation.test.js
describe('Navigation', () => {
    it('should navigate between categories', () => {
        cy.visit('/');
        cy.get('[data-category="exploits"]').click();
        cy.get('.card.active').should('have.attr', 'data-card', 'exploits');
    });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run unit tests
npm run test:unit

# Run E2E tests
npm run test:e2e

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/unit/search.test.js
```

---

## Pull Request Process

### Before Submitting

1. **Update your fork**
   ```bash
   git remote add upstream https://github.com/original/rabbit-r1-hub.git
   git fetch upstream
   git checkout main
   git merge upstream/main
   ```

2. **Create feature branch**
   ```bash
   git checkout -b feature/your-feature
   ```

3. **Make changes**
   - Write clean, documented code
   - Follow coding standards
   - Add/update tests
   - Update documentation

4. **Test thoroughly**
   ```bash
   npm test
   npm run lint
   npm run build
   ```

5. **Commit with clear messages**
   ```bash
   git add .
   git commit -m "feat: Add new exploit to database
   
   - Added Kamakiri exploit details
   - Updated total project count
   - Fixed broken link in tools section"
   ```

### Commit Message Format

Use conventional commits:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test updates
- `chore:` Maintenance tasks

### Submitting PR

1. **Push to your fork**
   ```bash
   git push origin feature/your-feature
   ```

2. **Create Pull Request**
   - Go to GitHub
   - Click "New Pull Request"
   - Select your branch
   - Fill out PR template

3. **PR Template**
   ```markdown
   ## Description
   Brief description of changes
   
   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Documentation update
   - [ ] Project addition
   
   ## Testing
   - [ ] Tests pass locally
   - [ ] Lint checks pass
   - [ ] Build succeeds
   
   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] Self-review completed
   - [ ] Documentation updated
   - [ ] No breaking changes
   ```

4. **Address Review Comments**
   - Respond to feedback
   - Make requested changes
   - Push updates to same branch

---

## Issue Guidelines

### Bug Reports

```markdown
**Describe the bug**
Clear description of the issue

**To Reproduce**
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
What should happen

**Screenshots**
If applicable

**Environment:**
- OS: [e.g., Windows 11]
- Browser: [e.g., Chrome 119]
- Version: [e.g., 2.3.0]

**Additional context**
Any other relevant information
```

### Feature Requests

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Describe the solution**
What you'd like to see

**Describe alternatives**
Other solutions you've considered

**Additional context**
Mockups, examples, etc.
```

---

## Documentation

### Adding Documentation

1. **README Updates**
   - Keep README current
   - Update statistics
   - Add new features

2. **Code Documentation**
   ```javascript
   /**
    * Calculates project relevance score
    * @param {Object} project - Project object
    * @param {string} query - Search query
    * @returns {number} Relevance score (0-1)
    * @example
    * const score = calculateRelevance(project, 'exploit');
    * // Returns: 0.85
    */
   function calculateRelevance(project, query) {
       // Implementation
   }
   ```

3. **API Documentation**
   - Update API_SPEC.md for API changes
   - Include request/response examples
   - Document error codes

4. **Architecture Documentation**
   - Update ARCHITECTURE.md for structural changes
   - Add diagrams when helpful
   - Explain design decisions

---

## Community

### Getting Help

- **Discord**: [Join our server](https://discord.gg/rabbitude)
- **GitHub Discussions**: [Ask questions](https://github.com/yourusername/rabbit-r1-hub/discussions)
- **Issues**: [Report bugs](https://github.com/yourusername/rabbit-r1-hub/issues)

### Communication Channels

| Channel | Purpose | Response Time |
|---------|---------|--------------|
| GitHub Issues | Bug reports, features | 24-48 hours |
| Discord #general | General discussion | Real-time |
| Discord #dev | Development help | Real-time |
| Email | Security issues | 24 hours |

### Recognition

Contributors are recognized in:
- [CONTRIBUTORS.md](CONTRIBUTORS.md)
- GitHub contributors page
- Release notes
- Annual contributor spotlight

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## Questions?

If you have questions about contributing, please:
1. Check existing documentation
2. Search closed issues
3. Ask in Discord
4. Create a discussion topic

Thank you for contributing to Rabbit R1 Hub! 🐰🧡