// Rabbit R1 Hub - Main Application JavaScript
// Version: 2.3.0
// Date: November 2025

// Global variables
let currentCategory = 'overview';
let currentCardIndex = 0;
let projectDatabase = null;
let searchResults = [];

// Initialize application
async function initializeApp() {
    console.log('🐰 Initializing Rabbit R1 Hub...');
    
    // Load project database
    await loadProjectDatabase();
    
    // Initialize UI components
    initializeTime();
    initializeNavigation();
    initializeScrollWheel();
    initializePTTButton();
    initializeSearch();
    initializeKeyboardControls();
    
    // Load initial content
    loadProjects('overview');
    
    // Log statistics
    logStatistics();
    
    console.log('✅ Rabbit R1 Hub initialized successfully!');
}

// Load project database
async function loadProjectDatabase() {
    try {
        // Use the embedded database from database.js
        projectDatabase = window.rabbitR1Database;
        console.log(`📊 Loaded ${Object.values(projectDatabase).flat().length} projects`);
    } catch (error) {
        console.error('Error loading project database:', error);
        projectDatabase = getEmptyDatabase();
    }
}

// Get empty database structure
function getEmptyDatabase() {
    return {
        exploits: [],
        mods: [],
        roms: [],
        tools: [],
        hardware: [],
        research: [],
        community: []
    };
}

// Initialize time display
function initializeTime() {
    function updateTime() {
        const now = new Date();
        const time = now.toTimeString().slice(0, 5);
        const timeElement = document.getElementById('currentTime');
        if (timeElement) {
            timeElement.textContent = time;
        }
    }
    
    setInterval(updateTime, 1000);
    updateTime();
}

// Initialize navigation
function initializeNavigation() {
    const tabs = document.querySelectorAll('.nav-tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            
            // Add active to clicked tab
            this.classList.add('active');
            
            // Get category
            const category = this.dataset.category;
            
            // Show corresponding card
            showCard(category);
            
            // Load projects for category
            if (category !== 'overview') {
                loadProjects(category);
            }
            
            // Update current category
            currentCategory = category;
            
            // Add animation
            this.classList.add('fade-in');
        });
    });
}

// Show card
function showCard(category) {
    const cards = document.querySelectorAll('.card');
    
    cards.forEach(card => {
        if (card.dataset.card === category) {
            card.classList.remove('hidden', 'next', 'prev');
            card.classList.add('active', 'fade-in');
        } else {
            card.classList.remove('active', 'next', 'prev');
            card.classList.add('hidden');
        }
    });
}

// Load projects for category
function loadProjects(category) {
    if (category === 'overview') return;
    
    const gridId = category + 'Grid';
    const grid = document.getElementById(gridId);
    
    if (!grid) return;
    
    const projects = projectDatabase[category] || [];
    
    // Clear existing content
    grid.innerHTML = '';
    
    // Add loading state
    if (projects.length === 0) {
        grid.innerHTML = '<div style="text-align: center; color: rgba(255,255,255,0.5);">No projects found</div>';
        return;
    }
    
    // Render projects
    projects.forEach((project, index) => {
        const projectElement = createProjectElement(project, category);
        projectElement.style.animationDelay = `${index * 0.05}s`;
        projectElement.classList.add('fade-in');
        grid.appendChild(projectElement);
    });
}

// Create project element
function createProjectElement(project, category) {
    const div = document.createElement('div');
    div.className = 'project-item';
    
    let metaInfo = '';
    
    // Build meta information based on category
    if (category === 'exploits') {
        metaInfo = `Risk: ${project.risk} | Status: ${project.status}`;
    } else if (category === 'mods') {
        metaInfo = `Type: ${project.type} | ${project.compatibility}`;
    } else if (category === 'roms') {
        metaInfo = `Android ${project.android} | ${project.status}`;
    } else if (category === 'tools') {
        metaInfo = `Platform: ${project.platform} | ${project.category}`;
    } else if (category === 'hardware') {
        metaInfo = `Difficulty: ${project.difficulty} | Risk: ${project.risk}`;
    } else if (category === 'research') {
        metaInfo = `Author: ${project.author} | ${project.date}`;
    } else if (category === 'community') {
        metaInfo = `Type: ${project.type} | Members: ${project.members || 'N/A'}`;
    }
    
    div.innerHTML = `
        <div class="project-name">${project.name}</div>
        <div class="project-description">${project.description}</div>
        <div class="project-meta">${metaInfo}</div>
        <a href="${project.link}" class="project-link" target="_blank" rel="noopener">View Project →</a>
    `;
    
    return div;
}

// Initialize scroll wheel
function initializeScrollWheel() {
    let scrollStartY = 0;
    let isScrolling = false;
    const scrollWheel = document.getElementById('scrollWheel');
    
    if (!scrollWheel) return;
    
    // Mouse events
    scrollWheel.addEventListener('mousedown', startScroll);
    document.addEventListener('mousemove', handleScroll);
    document.addEventListener('mouseup', endScroll);
    
    // Touch events
    scrollWheel.addEventListener('touchstart', startScroll);
    document.addEventListener('touchmove', handleScroll);
    document.addEventListener('touchend', endScroll);
    
    function startScroll(e) {
        e.preventDefault();
        isScrolling = true;
        scrollStartY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
        scrollWheel.style.background = 'var(--r1-orange-bright)';
        scrollWheel.style.transform = 'scale(1.1)';
    }
    
    function handleScroll(e) {
        if (!isScrolling) return;
        e.preventDefault();
        
        const currentY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
        const deltaY = currentY - scrollStartY;
        
        if (Math.abs(deltaY) > 30) {
            if (deltaY > 0) {
                scrollCard('down');
            } else {
                scrollCard('up');
            }
            scrollStartY = currentY;
        }
    }
    
    function endScroll() {
        isScrolling = false;
        scrollWheel.style.background = 'var(--r1-orange)';
        scrollWheel.style.transform = 'scale(1)';
    }
}

// Scroll card navigation
function scrollCard(direction) {
    const tabs = document.querySelectorAll('.nav-tab');
    const currentIndex = Array.from(tabs).findIndex(tab => tab.classList.contains('active'));
    
    let newIndex;
    if (direction === 'up') {
        newIndex = Math.max(0, currentIndex - 1);
    } else {
        newIndex = Math.min(tabs.length - 1, currentIndex + 1);
    }
    
    if (newIndex !== currentIndex) {
        tabs[newIndex].click();
        
        // Haptic feedback simulation
        if (navigator.vibrate) {
            navigator.vibrate(10);
        }
    }
}

// Initialize PTT button
function initializePTTButton() {
    const pttButton = document.getElementById('pttButton');
    if (!pttButton) return;
    
    let isRecording = false;
    
    pttButton.addEventListener('mousedown', startRecording);
    pttButton.addEventListener('mouseup', stopRecording);
    pttButton.addEventListener('touchstart', startRecording);
    pttButton.addEventListener('touchend', stopRecording);
    
    function startRecording(e) {
        e.preventDefault();
        isRecording = true;
        pttButton.style.background = 'var(--r1-danger)';
        pttButton.style.transform = 'scale(1.2)';
        pttButton.innerHTML = '🔴';
        console.log('🎤 Recording started...');
        
        // Haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }
    
    function stopRecording(e) {
        e.preventDefault();
        isRecording = false;
        pttButton.style.background = 'var(--r1-orange)';
        pttButton.style.transform = 'scale(1)';
        pttButton.innerHTML = '🎤';
        console.log('⏹️ Recording stopped.');
        
        // Haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate(20);
        }
    }
}

// Initialize search
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.querySelector('.search-button');
    
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // Auto-search on input
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (searchInput.value.length >= 2) {
                    performSearch();
                }
            }, 300);
        });
    }
}

// Perform search
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput ? searchInput.value.toLowerCase() : '';
    
    if (!query || query.length < 2) {
        hideSearchResults();
        return;
    }
    
    searchResults = [];
    
    // Search through all categories
    Object.entries(projectDatabase).forEach(([category, projects]) => {
        projects.forEach(project => {
            if (project.name.toLowerCase().includes(query) || 
                project.description.toLowerCase().includes(query)) {
                searchResults.push({ ...project, category });
            }
        });
    });
    
    displaySearchResults(searchResults);
}

// Display search results
function displaySearchResults(results) {
    const searchResultsContainer = document.getElementById('searchResults');
    const searchGrid = document.getElementById('searchGrid');
    const searchCount = document.getElementById('searchCount');
    
    if (!searchResultsContainer || !searchGrid || !searchCount) return;
    
    // Update count
    searchCount.textContent = results.length;
    
    // Clear previous results
    searchGrid.innerHTML = '';
    
    if (results.length === 0) {
        searchGrid.innerHTML = '<div style="text-align: center; color: rgba(255,255,255,0.5);">No results found</div>';
    } else {
        // Display results
        results.forEach((result, index) => {
            const element = createProjectElement(result, result.category);
            element.style.animationDelay = `${index * 0.05}s`;
            element.classList.add('fade-in');
            searchGrid.appendChild(element);
        });
    }
    
    // Show results container
    searchResultsContainer.classList.add('active');
}

// Hide search results
function hideSearchResults() {
    const searchResultsContainer = document.getElementById('searchResults');
    if (searchResultsContainer) {
        searchResultsContainer.classList.remove('active');
    }
}

// Initialize keyboard controls
function initializeKeyboardControls() {
    document.addEventListener('keydown', (e) => {
        // Arrow navigation
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            scrollCard('up');
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            scrollCard('down');
        } else if (e.key === 'Enter') {
            // Activate current card
            console.log('Card activated:', currentCategory);
        } else if (e.key === 'Escape') {
            // Clear search
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.value = '';
                hideSearchResults();
            }
        }
        
        // Number shortcuts for categories
        const numberKeys = ['1', '2', '3', '4', '5', '6', '7', '8'];
        if (numberKeys.includes(e.key)) {
            const index = parseInt(e.key) - 1;
            const tabs = document.querySelectorAll('.nav-tab');
            if (tabs[index]) {
                tabs[index].click();
            }
        }
    });
}

// Log statistics
function logStatistics() {
    const stats = {
        totalProjects: Object.values(projectDatabase).flat().length,
        categories: Object.keys(projectDatabase).length,
        exploits: projectDatabase.exploits?.length || 0,
        mods: projectDatabase.mods?.length || 0,
        roms: projectDatabase.roms?.length || 0,
        tools: projectDatabase.tools?.length || 0,
        hardware: projectDatabase.hardware?.length || 0,
        research: projectDatabase.research?.length || 0,
        community: projectDatabase.community?.length || 0
    };
    
    console.log('📊 Rabbit R1 Hub Statistics:', stats);
    
    // Display in console as table
    console.table(stats);
    
    return stats;
}

// Export functions for global use
window.initializeApp = initializeApp;
window.performSearch = performSearch;
window.scrollCard = scrollCard;