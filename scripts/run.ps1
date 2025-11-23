# Rabbit R1 Hub - Windows Startup Script
# PowerShell script for Windows 11 + WSL2

$ErrorActionPreference = "Stop"

# ASCII Art Banner
Write-Host @"

    ____       __    __    _ __     ____  ___    __  __      __  
   / __ \____ _/ /_  / /_  (_) /_   / __ <  /   / / / /_  __/ /_ 
  / /_/ / __ '/ __ \/ __ \/ / __/  / /_/ / /   / /_/ / / / / __ \
 / _, _/ /_/ / /_/ / /_/ / / /_   / _, _/ /   / __  / /_/ / /_/ /
/_/ |_|\__,_/_.___/_.___/_/\__/  /_/ |_/_/   /_/ /_/\__,_/_.___/ 
                                                                  
            🐰 Complete Resource Center v2.3.0 🐰
                 357 Projects | 7 Categories
"@ -ForegroundColor Cyan

Write-Host "`n=========================================" -ForegroundColor Yellow
Write-Host " Initializing Rabbit R1 Hub Environment" -ForegroundColor Yellow
Write-Host "=========================================`n" -ForegroundColor Yellow

# Function to check if a command exists
function Test-Command {
    param($Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    } catch {
        return $false
    }
}

# Function to print status
function Write-Status {
    param(
        [string]$Message,
        [string]$Status = "INFO",
        [string]$Color = "White"
    )
    
    $timestamp = Get-Date -Format "HH:mm:ss"
    $prefix = "[$timestamp]"
    
    switch ($Status) {
        "OK"      { $statusColor = "Green"; $symbol = "✓" }
        "ERROR"   { $statusColor = "Red"; $symbol = "✗" }
        "WARNING" { $statusColor = "Yellow"; $symbol = "!" }
        "INFO"    { $statusColor = "Cyan"; $symbol = "→" }
        default   { $statusColor = $Color; $symbol = "•" }
    }
    
    Write-Host $prefix -ForegroundColor DarkGray -NoNewline
    Write-Host " [$Status]" -ForegroundColor $statusColor -NoNewline
    Write-Host " $symbol $Message" -ForegroundColor $Color
}

# Check Docker installation
Write-Status "Checking Docker installation..." "INFO"
if (Test-Command "docker") {
    $dockerVersion = docker --version
    Write-Status "Docker found: $dockerVersion" "OK"
    
    # Check if Docker is running
    try {
        docker ps | Out-Null
        Write-Status "Docker daemon is running" "OK"
    } catch {
        Write-Status "Docker is not running. Starting Docker Desktop..." "WARNING"
        
        # Try to start Docker Desktop
        if (Test-Path "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe") {
            Start-Process "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
            Write-Status "Waiting for Docker to start (30 seconds)..." "INFO"
            Start-Sleep -Seconds 30
            
            # Check again
            try {
                docker ps | Out-Null
                Write-Status "Docker started successfully" "OK"
            } catch {
                Write-Status "Docker failed to start. Please start Docker Desktop manually." "ERROR"
                Read-Host "Press Enter to continue with local development server..."
                $useLocal = $true
            }
        } else {
            Write-Status "Docker Desktop not found. Falling back to local server." "WARNING"
            $useLocal = $true
        }
    }
} else {
    Write-Status "Docker not installed. Using local development server." "WARNING"
    $useLocal = $true
}

# Check Node.js installation
Write-Status "Checking Node.js installation..." "INFO"
if (Test-Command "node") {
    $nodeVersion = node --version
    Write-Status "Node.js found: $nodeVersion" "OK"
    
    # Check npm
    if (Test-Command "npm") {
        $npmVersion = npm --version
        Write-Status "npm found: $npmVersion" "OK"
    } else {
        Write-Status "npm not found. Please install Node.js with npm." "ERROR"
        exit 1
    }
} else {
    Write-Status "Node.js not installed." "WARNING"
    if ($useLocal) {
        Write-Status "Node.js is required for local development." "ERROR"
        Write-Host "`nPlease install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
        exit 1
    }
}

# Check if we're in the right directory
if (!(Test-Path "index.html")) {
    Write-Status "index.html not found. Are you in the right directory?" "ERROR"
    Write-Host "Current directory: $(Get-Location)" -ForegroundColor Yellow
    Write-Host "Please navigate to the Rabbit R1 Hub directory and run this script again." -ForegroundColor Yellow
    exit 1
}

Write-Status "Project structure validated" "OK"

# Create necessary directories if they don't exist
$directories = @("logs", "data", "dist", "node_modules")
foreach ($dir in $directories) {
    if (!(Test-Path $dir)) {
        Write-Status "Creating directory: $dir" "INFO"
        New-Item -ItemType Directory -Path $dir | Out-Null
    }
}

# Install dependencies if needed
if (!(Test-Path "node_modules")) {
    Write-Status "Installing dependencies..." "INFO"
    try {
        npm install --silent
        Write-Status "Dependencies installed successfully" "OK"
    } catch {
        Write-Status "Failed to install dependencies" "WARNING"
    }
}

# Choose deployment method
if (!$useLocal) {
    Write-Host "`n=========================================" -ForegroundColor Cyan
    Write-Host " Choose Deployment Method:" -ForegroundColor Cyan
    Write-Host "=========================================`n" -ForegroundColor Cyan
    Write-Host "[1] Docker Compose (Recommended)" -ForegroundColor Green
    Write-Host "[2] Docker Direct" -ForegroundColor Yellow
    Write-Host "[3] Local Development Server" -ForegroundColor Blue
    Write-Host "[4] Open index.html directly" -ForegroundColor Magenta
    Write-Host ""
    
    $choice = Read-Host "Enter your choice (1-4)"
} else {
    $choice = "3"
}

switch ($choice) {
    "1" {
        # Docker Compose
        Write-Status "Starting with Docker Compose..." "INFO"
        
        # Check docker-compose.yml exists
        if (!(Test-Path "docker-compose.yml")) {
            Write-Status "docker-compose.yml not found!" "ERROR"
            exit 1
        }
        
        # Stop any existing containers
        Write-Status "Stopping existing containers..." "INFO"
        docker-compose down 2>$null
        
        # Build and start
        Write-Status "Building Docker image..." "INFO"
        docker-compose build
        
        Write-Status "Starting services..." "INFO"
        docker-compose up -d
        
        # Wait for services to be ready
        Write-Status "Waiting for services to be ready..." "INFO"
        Start-Sleep -Seconds 5
        
        # Check if services are running
        $runningContainers = docker-compose ps --services --filter "status=running" | Out-String
        if ($runningContainers) {
            Write-Status "Services started successfully" "OK"
            $url = "http://localhost:3000"
        } else {
            Write-Status "Failed to start services" "ERROR"
            docker-compose logs
            exit 1
        }
    }
    
    "2" {
        # Docker Direct
        Write-Status "Starting with Docker..." "INFO"
        
        # Check Dockerfile exists
        if (!(Test-Path "Dockerfile")) {
            Write-Status "Dockerfile not found!" "ERROR"
            exit 1
        }
        
        # Build image
        Write-Status "Building Docker image..." "INFO"
        docker build -t rabbit-r1-hub .
        
        # Stop existing container if running
        docker stop rabbit-r1-hub 2>$null
        docker rm rabbit-r1-hub 2>$null
        
        # Run container
        Write-Status "Starting container..." "INFO"
        docker run -d `
            --name rabbit-r1-hub `
            -p 3000:80 `
            -v "${PWD}/data:/usr/share/nginx/html/data" `
            -v "${PWD}/logs:/var/log/nginx" `
            rabbit-r1-hub
        
        if ($?) {
            Write-Status "Container started successfully" "OK"
            $url = "http://localhost:3000"
        } else {
            Write-Status "Failed to start container" "ERROR"
            exit 1
        }
    }
    
    "3" {
        # Local Development Server
        Write-Status "Starting local development server..." "INFO"
        
        # Check if http-server is installed globally
        $httpServerInstalled = npm list -g http-server 2>$null | Select-String "http-server"
        
        if (!$httpServerInstalled) {
            Write-Status "Installing http-server..." "INFO"
            npm install -g http-server
        }
        
        # Start server in new window
        Write-Status "Starting HTTP server on port 3000..." "INFO"
        $serverProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "http-server -p 3000 -c-1 --cors" -PassThru
        
        Start-Sleep -Seconds 2
        
        if ($serverProcess.HasExited) {
            Write-Status "Failed to start server" "ERROR"
            exit 1
        } else {
            Write-Status "Server started successfully" "OK"
            $url = "http://localhost:3000"
        }
    }
    
    "4" {
        # Open directly
        Write-Status "Opening index.html directly..." "INFO"
        $url = "file:///$((Get-Location).Path.Replace('\', '/'))/index.html"
    }
    
    default {
        Write-Status "Invalid choice" "ERROR"
        exit 1
    }
}

# Open in browser
Write-Host "`n=========================================" -ForegroundColor Green
Write-Host " 🚀 Rabbit R1 Hub is ready!" -ForegroundColor Green
Write-Host "=========================================`n" -ForegroundColor Green

Write-Status "Opening browser..." "INFO"
Start-Process $url

# Display access information
Write-Host "`n📋 Access Information:" -ForegroundColor Cyan
Write-Host "├─ Local URL: $url" -ForegroundColor White
Write-Host "├─ Network URL: http://$(Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike '*Loopback*'} | Select-Object -First 1 -ExpandProperty IPAddress):3000" -ForegroundColor White
Write-Host "└─ Status: Running" -ForegroundColor Green

if ($choice -in "1", "2") {
    Write-Host "`n🐳 Docker Commands:" -ForegroundColor Cyan
    Write-Host "├─ View logs: docker logs -f rabbit-r1-hub" -ForegroundColor White
    Write-Host "├─ Stop: docker stop rabbit-r1-hub" -ForegroundColor White
    Write-Host "├─ Restart: docker restart rabbit-r1-hub" -ForegroundColor White
    Write-Host "└─ Remove: docker rm rabbit-r1-hub" -ForegroundColor White
}

if ($choice -eq "1") {
    Write-Host "`n📊 Additional Services:" -ForegroundColor Cyan
    Write-Host "├─ Redis Cache: http://localhost:6379" -ForegroundColor White
    Write-Host "├─ Prometheus: http://localhost:9090" -ForegroundColor White
    Write-Host "└─ Grafana: http://localhost:3001 (admin/rabbit123)" -ForegroundColor White
}

Write-Host "`n✨ Tips:" -ForegroundColor Yellow
Write-Host "├─ Press Ctrl+C to stop the server" -ForegroundColor White
Write-Host "├─ Use arrow keys to navigate categories" -ForegroundColor White
Write-Host "├─ Press 1-8 for quick category access" -ForegroundColor White
Write-Host "└─ Search for projects with the search bar" -ForegroundColor White

Write-Host "`n📖 Documentation:" -ForegroundColor Cyan
Write-Host "├─ README: ./README.md" -ForegroundColor White
Write-Host "├─ Architecture: ./docs/ARCHITECTURE.md" -ForegroundColor White
Write-Host "├─ API Spec: ./docs/API_SPEC.md" -ForegroundColor White
Write-Host "└─ Contributing: ./docs/CONTRIBUTING.md" -ForegroundColor White

Write-Host "`n=========================================" -ForegroundColor Green
Write-Host " Happy Hacking! 🐰" -ForegroundColor Green
Write-Host "=========================================`n" -ForegroundColor Green

# Keep window open if not using Docker
if ($choice -eq "3") {
    Write-Host "Press any key to stop the server and exit..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    
    # Stop the server
    if ($serverProcess -and !$serverProcess.HasExited) {
        Stop-Process -Id $serverProcess.Id -Force
        Write-Status "Server stopped" "OK"
    }
}

# Clean exit
exit 0