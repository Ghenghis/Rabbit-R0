#!/bin/bash

# Rabbit R1 Hub - Linux/Mac Startup Script
# Bash script for Linux, macOS, and WSL2

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# ASCII Art Banner
echo -e "${CYAN}"
cat << "EOF"

    ____       __    __    _ __     ____  ___    __  __      __  
   / __ \____ _/ /_  / /_  (_) /_   / __ <  /   / / / /_  __/ /_ 
  / /_/ / __ '/ __ \/ __ \/ / __/  / /_/ / /   / /_/ / / / / __ \
 / _, _/ /_/ / /_/ / /_/ / / /_   / _, _/ /   / __  / /_/ / /_/ /
/_/ |_|\__,_/_.___/_.___/_/\__/  /_/ |_/_/   /_/ /_/\__,_/_.___/ 
                                                                  
            🐰 Complete Resource Center v2.3.0 🐰
                 357 Projects | 7 Categories

EOF
echo -e "${NC}"

echo -e "${YELLOW}=========================================${NC}"
echo -e "${YELLOW} Initializing Rabbit R1 Hub Environment${NC}"
echo -e "${YELLOW}=========================================${NC}\n"

# Function to print status messages
print_status() {
    local message="$1"
    local status="${2:-INFO}"
    local timestamp=$(date +"%H:%M:%S")
    
    case $status in
        OK)
            echo -e "${WHITE}[$timestamp]${NC} ${GREEN}[$status]${NC} ✓ $message"
            ;;
        ERROR)
            echo -e "${WHITE}[$timestamp]${NC} ${RED}[$status]${NC} ✗ $message"
            ;;
        WARNING)
            echo -e "${WHITE}[$timestamp]${NC} ${YELLOW}[$status]${NC} ! $message"
            ;;
        INFO)
            echo -e "${WHITE}[$timestamp]${NC} ${CYAN}[$status]${NC} → $message"
            ;;
        *)
            echo -e "${WHITE}[$timestamp]${NC} ${WHITE}[$status]${NC} • $message"
            ;;
    esac
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to detect OS
detect_os() {
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        if grep -q Microsoft /proc/version; then
            echo "wsl"
        else
            echo "linux"
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        echo "macos"
    elif [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
        echo "windows"
    else
        echo "unknown"
    fi
}

# Detect operating system
OS=$(detect_os)
print_status "Detected OS: $OS" "INFO"

# Check Docker installation
print_status "Checking Docker installation..." "INFO"
USE_DOCKER=true

if command_exists docker; then
    DOCKER_VERSION=$(docker --version | cut -d' ' -f3 | sed 's/,//')
    print_status "Docker found: version $DOCKER_VERSION" "OK"
    
    # Check if Docker daemon is running
    if docker ps >/dev/null 2>&1; then
        print_status "Docker daemon is running" "OK"
    else
        print_status "Docker daemon is not running" "WARNING"
        
        # Try to start Docker based on OS
        case $OS in
            linux)
                if command_exists systemctl; then
                    print_status "Attempting to start Docker service..." "INFO"
                    sudo systemctl start docker
                    sleep 3
                    if docker ps >/dev/null 2>&1; then
                        print_status "Docker started successfully" "OK"
                    else
                        print_status "Failed to start Docker" "ERROR"
                        USE_DOCKER=false
                    fi
                else
                    print_status "Cannot start Docker automatically" "WARNING"
                    USE_DOCKER=false
                fi
                ;;
            macos)
                if [ -d "/Applications/Docker.app" ]; then
                    print_status "Starting Docker Desktop..." "INFO"
                    open -a Docker
                    print_status "Waiting for Docker to start (30 seconds)..." "INFO"
                    
                    # Wait for Docker to be ready
                    counter=0
                    while ! docker ps >/dev/null 2>&1 && [ $counter -lt 30 ]; do
                        sleep 1
                        counter=$((counter + 1))
                        echo -n "."
                    done
                    echo ""
                    
                    if docker ps >/dev/null 2>&1; then
                        print_status "Docker started successfully" "OK"
                    else
                        print_status "Docker failed to start" "ERROR"
                        USE_DOCKER=false
                    fi
                else
                    print_status "Docker Desktop not found" "WARNING"
                    USE_DOCKER=false
                fi
                ;;
            wsl)
                print_status "Please ensure Docker Desktop is running on Windows" "WARNING"
                USE_DOCKER=false
                ;;
            *)
                USE_DOCKER=false
                ;;
        esac
    fi
else
    print_status "Docker not installed" "WARNING"
    USE_DOCKER=false
fi

# Check Node.js installation
print_status "Checking Node.js installation..." "INFO"
if command_exists node; then
    NODE_VERSION=$(node --version)
    print_status "Node.js found: $NODE_VERSION" "OK"
    
    if command_exists npm; then
        NPM_VERSION=$(npm --version)
        print_status "npm found: $NPM_VERSION" "OK"
    else
        print_status "npm not found" "ERROR"
        if [ "$USE_DOCKER" = false ]; then
            print_status "Node.js with npm is required for local development" "ERROR"
            echo -e "\n${YELLOW}Please install Node.js from: https://nodejs.org/${NC}"
            exit 1
        fi
    fi
else
    print_status "Node.js not installed" "WARNING"
    if [ "$USE_DOCKER" = false ]; then
        print_status "Node.js is required for local development" "ERROR"
        echo -e "\n${YELLOW}Please install Node.js from: https://nodejs.org/${NC}"
        exit 1
    fi
fi

# Check if we're in the right directory
if [ ! -f "index.html" ]; then
    print_status "index.html not found. Are you in the right directory?" "ERROR"
    echo -e "${YELLOW}Current directory: $(pwd)${NC}"
    echo "Please navigate to the Rabbit R1 Hub directory and run this script again."
    exit 1
fi

print_status "Project structure validated" "OK"

# Create necessary directories if they don't exist
DIRECTORIES=("logs" "data" "dist" "node_modules")
for dir in "${DIRECTORIES[@]}"; do
    if [ ! -d "$dir" ]; then
        print_status "Creating directory: $dir" "INFO"
        mkdir -p "$dir"
    fi
done

# Install dependencies if needed
if [ ! -d "node_modules" ] && command_exists npm; then
    print_status "Installing dependencies..." "INFO"
    npm install --silent
    if [ $? -eq 0 ]; then
        print_status "Dependencies installed successfully" "OK"
    else
        print_status "Failed to install dependencies" "WARNING"
    fi
fi

# Function to open URL in browser
open_browser() {
    local url=$1
    
    case $OS in
        linux|wsl)
            if command_exists xdg-open; then
                xdg-open "$url" 2>/dev/null &
            elif command_exists gnome-open; then
                gnome-open "$url" 2>/dev/null &
            elif [ "$OS" = "wsl" ]; then
                cmd.exe /c start "$url" 2>/dev/null &
            else
                print_status "Could not open browser automatically" "WARNING"
                echo -e "${YELLOW}Please open manually: $url${NC}"
            fi
            ;;
        macos)
            open "$url"
            ;;
        *)
            print_status "Could not open browser automatically" "WARNING"
            echo -e "${YELLOW}Please open manually: $url${NC}"
            ;;
    esac
}

# Choose deployment method
echo -e "\n${CYAN}=========================================${NC}"
echo -e "${CYAN} Choose Deployment Method:${NC}"
echo -e "${CYAN}=========================================${NC}\n"

if [ "$USE_DOCKER" = true ]; then
    echo -e "${GREEN}[1] Docker Compose (Recommended)${NC}"
    echo -e "${YELLOW}[2] Docker Direct${NC}"
    echo -e "${BLUE}[3] Local Development Server${NC}"
    echo -e "${MAGENTA}[4] Open index.html directly${NC}"
    echo ""
    read -p "Enter your choice (1-4): " choice
else
    echo -e "${BLUE}[3] Local Development Server${NC}"
    echo -e "${MAGENTA}[4] Open index.html directly${NC}"
    echo ""
    read -p "Enter your choice (3-4): " choice
fi

case $choice in
    1)
        if [ "$USE_DOCKER" = false ]; then
            print_status "Docker is not available" "ERROR"
            exit 1
        fi
        
        # Docker Compose
        print_status "Starting with Docker Compose..." "INFO"
        
        if [ ! -f "docker-compose.yml" ]; then
            print_status "docker-compose.yml not found!" "ERROR"
            exit 1
        fi
        
        # Stop existing containers
        print_status "Stopping existing containers..." "INFO"
        docker-compose down 2>/dev/null
        
        # Build and start
        print_status "Building Docker image..." "INFO"
        docker-compose build
        
        print_status "Starting services..." "INFO"
        docker-compose up -d
        
        # Wait for services
        print_status "Waiting for services to be ready..." "INFO"
        sleep 5
        
        # Check if services are running
        if docker-compose ps | grep -q "Up"; then
            print_status "Services started successfully" "OK"
            URL="http://localhost:3000"
        else
            print_status "Failed to start services" "ERROR"
            docker-compose logs
            exit 1
        fi
        ;;
        
    2)
        if [ "$USE_DOCKER" = false ]; then
            print_status "Docker is not available" "ERROR"
            exit 1
        fi
        
        # Docker Direct
        print_status "Starting with Docker..." "INFO"
        
        if [ ! -f "Dockerfile" ]; then
            print_status "Dockerfile not found!" "ERROR"
            exit 1
        fi
        
        # Build image
        print_status "Building Docker image..." "INFO"
        docker build -t rabbit-r1-hub .
        
        # Stop and remove existing container
        docker stop rabbit-r1-hub 2>/dev/null
        docker rm rabbit-r1-hub 2>/dev/null
        
        # Run container
        print_status "Starting container..." "INFO"
        docker run -d \
            --name rabbit-r1-hub \
            -p 3000:80 \
            -v "$(pwd)/data:/usr/share/nginx/html/data" \
            -v "$(pwd)/logs:/var/log/nginx" \
            rabbit-r1-hub
        
        if [ $? -eq 0 ]; then
            print_status "Container started successfully" "OK"
            URL="http://localhost:3000"
        else
            print_status "Failed to start container" "ERROR"
            exit 1
        fi
        ;;
        
    3)
        # Local Development Server
        print_status "Starting local development server..." "INFO"
        
        # Check if http-server is installed
        if ! npm list -g http-server >/dev/null 2>&1; then
            print_status "Installing http-server..." "INFO"
            npm install -g http-server
        fi
        
        # Start server
        print_status "Starting HTTP server on port 3000..." "INFO"
        http-server -p 3000 -c-1 --cors &
        SERVER_PID=$!
        
        sleep 2
        
        if kill -0 $SERVER_PID 2>/dev/null; then
            print_status "Server started successfully" "OK"
            URL="http://localhost:3000"
        else
            print_status "Failed to start server" "ERROR"
            exit 1
        fi
        ;;
        
    4)
        # Open directly
        print_status "Opening index.html directly..." "INFO"
        URL="file://$(pwd)/index.html"
        ;;
        
    *)
        print_status "Invalid choice" "ERROR"
        exit 1
        ;;
esac

# Get local IP address
if command_exists ip; then
    LOCAL_IP=$(ip -4 addr show | grep -oP '(?<=inet\s)\d+(\.\d+){3}' | grep -v 127.0.0.1 | head -n1)
elif command_exists ifconfig; then
    LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -n1)
else
    LOCAL_IP="unknown"
fi

# Display success message
echo -e "\n${GREEN}=========================================${NC}"
echo -e "${GREEN} 🚀 Rabbit R1 Hub is ready!${NC}"
echo -e "${GREEN}=========================================${NC}\n"

print_status "Opening browser..." "INFO"
open_browser "$URL"

# Display access information
echo -e "\n${CYAN}📋 Access Information:${NC}"
echo -e "├─ Local URL: ${WHITE}$URL${NC}"
if [ "$LOCAL_IP" != "unknown" ] && [ "$choice" != "4" ]; then
    echo -e "├─ Network URL: ${WHITE}http://$LOCAL_IP:3000${NC}"
fi
echo -e "└─ Status: ${GREEN}Running${NC}"

# Display Docker commands if using Docker
if [ "$choice" = "1" ] || [ "$choice" = "2" ]; then
    echo -e "\n${CYAN}🐳 Docker Commands:${NC}"
    echo -e "├─ View logs: ${WHITE}docker logs -f rabbit-r1-hub${NC}"
    echo -e "├─ Stop: ${WHITE}docker stop rabbit-r1-hub${NC}"
    echo -e "├─ Restart: ${WHITE}docker restart rabbit-r1-hub${NC}"
    echo -e "└─ Remove: ${WHITE}docker rm rabbit-r1-hub${NC}"
fi

# Display additional services if using Docker Compose
if [ "$choice" = "1" ]; then
    echo -e "\n${CYAN}📊 Additional Services:${NC}"
    echo -e "├─ Redis Cache: ${WHITE}http://localhost:6379${NC}"
    echo -e "├─ Prometheus: ${WHITE}http://localhost:9090${NC}"
    echo -e "└─ Grafana: ${WHITE}http://localhost:3001${NC} (admin/rabbit123)"
fi

# Display tips
echo -e "\n${YELLOW}✨ Tips:${NC}"
echo -e "├─ Press ${WHITE}Ctrl+C${NC} to stop the server"
echo -e "├─ Use ${WHITE}arrow keys${NC} to navigate categories"
echo -e "├─ Press ${WHITE}1-8${NC} for quick category access"
echo -e "└─ Search for projects with the ${WHITE}search bar${NC}"

# Display documentation
echo -e "\n${CYAN}📖 Documentation:${NC}"
echo -e "├─ README: ${WHITE}./README.md${NC}"
echo -e "├─ Architecture: ${WHITE}./docs/ARCHITECTURE.md${NC}"
echo -e "├─ API Spec: ${WHITE}./docs/API_SPEC.md${NC}"
echo -e "└─ Contributing: ${WHITE}./docs/CONTRIBUTING.md${NC}"

echo -e "\n${GREEN}=========================================${NC}"
echo -e "${GREEN} Happy Hacking! 🐰${NC}"
echo -e "${GREEN}=========================================${NC}\n"

# Keep running if using local server
if [ "$choice" = "3" ]; then
    echo -e "${YELLOW}Press Ctrl+C to stop the server and exit...${NC}"
    
    # Trap Ctrl+C
    trap 'echo -e "\n${CYAN}Stopping server...${NC}"; kill $SERVER_PID 2>/dev/null; print_status "Server stopped" "OK"; exit 0' INT
    
    # Wait for server process
    wait $SERVER_PID
fi

exit 0