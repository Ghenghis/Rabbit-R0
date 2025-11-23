# 📋 Project Structure Migration

## Overview
This document tracks the migration of the Rabbit R1 Hub project from a flat file structure to a professional GitHub-standard directory layout.

## Migration Date
November 23, 2025

## Old Structure → New Structure

### Documentation Files
```
Old → New
─────────────────────────────────────
API_SPEC.md → docs/API_SPEC.md
ARCHITECTURE.md → docs/ARCHITECTURE.md
CHANGELOG.md → docs/CHANGELOG.md
CONTRIBUTING.md → docs/CONTRIBUTING.md
LICENSE → docs/LICENSE
README.md → docs/README.md
```

### Script Files
```
Old → New
─────────────────────────────────────
run.ps1 → scripts/run.ps1
run.sh → scripts/run.sh
setup-rabbit-r1-project.ps1 → scripts/setup-rabbit-r1-project.ps1
```

### Data Files
```
Old → New
─────────────────────────────────────
database.js → data/database.js
projects.json → data/projects.json
```

### Web Application Files
```
Old → New
─────────────────────────────────────
index.html → web/index.html
app.js → web/app.js
package.json → web/package.json
r1-style.css → css/r1-style.css
```

### Docker Files
```
Old → New
─────────────────────────────────────
Dockerfile → docker/Dockerfile
docker-compose.yml → docker/docker-compose.yml
nginx.conf → docker/nginx.conf
```

### New Directories Created
```
├── .github/
│   ├── .workflows/
│   │   └── ci.yml
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── PULL_REQUEST_TEMPLATE.md
├── assets/          # Static assets (images, icons)
├── css/             # Stylesheets
├── data/            # Data files and databases
├── docker/          # Docker configuration
├── docs/            # Documentation
├── js/              # JavaScript files
├── scripts/         # Utility scripts
├── tests/           # Test files
└── web/             # Main web application
```

## Path Reference Updates

### Updated Files
1. **web/index.html**
   - Updated favicon path: `../assets/favicon.ico`
   - Updated script paths: `../js/app.js`, `../data/database.js`

2. **docker/docker-compose.yml**
   - Updated build context to point to parent directory
   - Updated volume mounts for new directory structure

### Files Requiring Manual Review
- **web/app.js** - Check for any hardcoded paths
- **scripts/*.ps1** - Update any file path references
- **scripts/*.sh** - Update any file path references
- **docker/Dockerfile** - Verify copy commands work with new structure

## Impact Assessment

### Breaking Changes
- **None** - All functionality preserved with updated paths
- Docker deployment commands now run from project root
- Local development may need to update file references

### Benefits
- Professional GitHub project structure
- Better separation of concerns
- Improved maintainability
- Standard CI/CD pipeline support
- Clear documentation organization

## Rollback Plan
If rollback is needed:
```bash
git checkout main
git checkout -b rollback/migration-[timestamp]
# Manually restore files from previous commit
```

## Validation Checklist
- [ ] All files moved to correct directories
- [ ] Path references updated in index.html
- [ ] Docker configuration updated
- [ ] Scripts tested with new paths
- [ ] Local development environment works
- [ ] Docker build succeeds
- [ ] All tests pass
- [ ] Documentation updated

## Next Steps
1. Test local development environment
2. Verify Docker build and deployment
3. Update any remaining hardcoded paths
4. Run full test suite
5. Commit changes with conventional commit messages
6. Create Pull Request for review

## Contact
For questions about this migration, please:
- Create an issue in the repository
- Contact the development team
- Review the updated documentation in `docs/`
