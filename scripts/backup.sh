#!/bin/bash

# Enterprise Backup Script for Rabbit R1 Hub
# Version: 1.0.0
# Purpose: Automated backup of critical data and configuration

set -euo pipefail

# Configuration
BACKUP_DIR="/backups/rabbit-r1-hub"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="rabbit-r1-backup_${TIMESTAMP}"
RETENTION_DAYS=30
LOG_FILE="/var/log/rabbit-r1-backup.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

log_error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1" | tee -a "$LOG_FILE"
}

log_warning() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1" | tee -a "$LOG_FILE"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if running as root
    if [[ $EUID -ne 0 ]]; then
        log_error "This script must be run as root"
        exit 1
    fi
    
    # Check if docker is running
    if ! docker info >/dev/null 2>&1; then
        log_error "Docker is not running"
        exit 1
    fi
    
    # Check if required directories exist
    if [[ ! -d "/data" ]]; then
        log_error "Data directory /data not found"
        exit 1
    fi
    
    # Check disk space (require at least 1GB free)
    available_space=$(df / | awk 'NR==2 {print $4}')
    if [[ $available_space -lt 1048576 ]]; then
        log_warning "Low disk space: ${available_space}KB available"
    fi
    
    log "Prerequisites check completed"
}

# Create backup directory
create_backup_dir() {
    log "Creating backup directory..."
    
    mkdir -p "$BACKUP_DIR"
    mkdir -p "$BACKUP_DIR/$BACKUP_NAME"
    
    log "Backup directory created: $BACKUP_DIR/$BACKUP_NAME"
}

# Backup application data
backup_data() {
    log "Backing up application data..."
    
    # Backup project database
    if [[ -d "/data" ]]; then
        cp -r /data "$BACKUP_DIR/$BACKUP_NAME/"
        log "Application data backed up"
    else
        log_warning "No data directory found"
    fi
}

# Backup Docker volumes
backup_docker_volumes() {
    log "Backing up Docker volumes..."
    
    # List of volumes to backup
    volumes=("docker_grafana-data" "docker_prometheus-data" "docker_redis-data")
    
    for volume in "${volumes[@]}"; do
        if docker volume inspect "$volume" >/dev/null 2>&1; then
            log "Backing up volume: $volume"
            docker run --rm \
                -v "$volume":/volume:ro \
                -v "$BACKUP_DIR/$BACKUP_NAME":/backup \
                alpine \
                tar czf "/backup/${volume}.tar.gz" -C /volume .
            log "Volume $volume backed up"
        else
            log_warning "Volume $volume not found"
        fi
    done
}

# Backup configuration files
backup_config() {
    log "Backing up configuration files..."
    
    # Create config directory
    mkdir -p "$BACKUP_DIR/$BACKUP_NAME/config"
    
    # Backup important config files
    config_files=(
        "docker/docker-compose.yml"
        "docker/Dockerfile"
        "docker/nginx/security.conf"
        ".env"
        "config/environments.yml"
        "package.json"
    )
    
    for file in "${config_files[@]}"; do
        if [[ -f "$file" ]]; then
            cp "$file" "$BACKUP_DIR/$BACKUP_NAME/config/"
            log "Config file backed up: $file"
        else
            log_warning "Config file not found: $file"
        fi
    done
}

# Backup source code
backup_source() {
    log "Backing up source code..."
    
    # Create source directory
    mkdir -p "$BACKUP_DIR/$BACKUP_NAME/source"
    
    # Backup critical source directories
    source_dirs=("web" "css" "js" "assets" "docs" "diagrams")
    
    for dir in "${source_dirs[@]}"; do
        if [[ -d "$dir" ]]; then
            cp -r "$dir" "$BACKUP_DIR/$BACKUP_NAME/source/"
            log "Source directory backed up: $dir"
        else
            log_warning "Source directory not found: $dir"
        fi
    done
}

# Create backup metadata
create_metadata() {
    log "Creating backup metadata..."
    
    cat > "$BACKUP_DIR/$BACKUP_NAME/metadata.json" << EOF
{
    "backup_name": "$BACKUP_NAME",
    "timestamp": "$(date -Iseconds)",
    "environment": "${NODE_ENV:-production}",
    "version": "$(cat package.json | grep version | cut -d'"' -f4)",
    "hostname": "$(hostname)",
    "docker_containers": $(docker ps --format "json" | jq -s .),
    "disk_usage": $(df -h / | awk 'NR==2 {print $5}'),
    "backup_size": "$(du -sh "$BACKUP_DIR/$BACKUP_NAME" | cut -f1)"
}
EOF
    
    log "Backup metadata created"
}

# Compress backup
compress_backup() {
    log "Compressing backup..."
    
    cd "$BACKUP_DIR"
    tar czf "${BACKUP_NAME}.tar.gz" "$BACKUP_NAME"
    
    # Verify compression
    if [[ -f "${BACKUP_NAME}.tar.gz" ]]; then
        local size=$(du -sh "${BACKUP_NAME}.tar.gz" | cut -f1)
        log "Backup compressed: ${BACKUP_NAME}.tar.gz (${size})"
        
        # Remove uncompressed directory
        rm -rf "$BACKUP_NAME"
    else
        log_error "Backup compression failed"
        exit 1
    fi
}

# Upload to cloud storage (if configured)
# Note: Cloud backup removed for free/open-source compliance
# Backups are stored locally in ${BACKUP_DIR}

# Cleanup old backups
cleanup_old_backups() {
    log "Cleaning up old backups (retention: ${RETENTION_DAYS} days)..."
    
    # Remove local backups older than retention period
    find "$BACKUP_DIR" -name "rabbit-r1-backup_*.tar.gz" -mtime +$RETENTION_DAYS -delete
    
    # Note: Cloud cleanup removed for free/open-source compliance
    # Only local backups are managed
    log "Old backups cleaned up"
}

# Verify backup integrity
verify_backup() {
    log "Verifying backup integrity..."
    
    local backup_file="${BACKUP_DIR}/${BACKUP_NAME}.tar.gz"
    
    # Check if file exists and is not empty
    if [[ ! -s "$backup_file" ]]; then
        log_error "Backup file is empty or missing"
        exit 1
    fi
    
    # Test archive integrity
    if ! tar -tzf "$backup_file" >/dev/null 2>&1; then
        log_error "Backup archive is corrupted"
        exit 1
    fi
    
    # Check metadata file
    if ! tar -xf "$backup_file" --to-stdout "$BACKUP_NAME/metadata.json" >/dev/null 2>&1; then
        log_error "Backup metadata is missing or corrupted"
        exit 1
    fi
    
    log "Backup integrity verified"
}

# Send notification
send_notification() {
    local status=$1
    local message=$2
    
    if [[ -n "${DISCORD_WEBHOOK:-}" ]]; then
        local color="65280" # Green for success
        local title="✅ Backup Successful"
        
        if [[ "$status" == "error" ]]; then
            color="16711680" # Red for error
            title="❌ Backup Failed"
        fi
        
        local payload=$(cat << EOF
{
    "embeds": [
        {
            "title": "$title",
            "description": "$message",
            "color": $color,
            "timestamp": "$(date -Iseconds)",
            "fields": [
                {
                    "name": "Backup Name",
                    "value": "$BACKUP_NAME",
                    "inline": true
                },
                {
                    "name": "Environment",
                    "value": "${NODE_ENV:-production}",
                    "inline": true
                },
                {
                    "name": "Host",
                    "value": "$(hostname)",
                    "inline": true
                }
            ]
        }
    ]
}
EOF
        )
        
        curl -H "Content-Type: application/json" \
             -X POST \
             -d "$payload" \
             "$DISCORD_WEBHOOK" \
             >/dev/null 2>&1 || log_warning "Failed to send Discord notification"
    fi
}

# Main backup function
main() {
    log "Starting Rabbit R1 Hub backup process..."
    
    # Set trap for cleanup on error
    trap 'log_error "Backup process failed"; send_notification error "Backup process failed during execution"; exit 1' ERR
    
    # Execute backup steps
    check_prerequisites
    create_backup_dir
    backup_data
    backup_docker_volumes
    backup_config
    backup_source
    create_metadata
    compress_backup
    verify_backup
    upload_to_cloud
    cleanup_old_backups
    
    # Success
    local backup_size=$(du -sh "${BACKUP_DIR}/${BACKUP_NAME}.tar.gz" | cut -f1)
    log "✅ Backup completed successfully: ${BACKUP_NAME}.tar.gz (${backup_size})"
    
    send_notification success "Backup completed successfully: ${BACKUP_NAME}.tar.gz (${backup_size})"
}

# Execute main function
main "$@"
