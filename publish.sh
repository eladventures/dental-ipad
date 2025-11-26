#!/bin/bash

set -e

# Configuration
APP_NAME="dentalemonapp"
DIST_DIR="dist"
BINS_DIR="bins"
REMOTE_HOST="downloads.mycure.md"
REMOTE_USER="app"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[$(date '+%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1" >&2
}

success() {
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')] SUCCESS:${NC} $1"
}

warn() {
    echo -e "${YELLOW}[$(date '+%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1"
}

# Check if dist directory exists
check_dist() {
    if [ ! -d "$DIST_DIR" ]; then
        error "Distribution directory '$DIST_DIR' not found!"
        error "Please run 'npm run build-only' first to create the build artifacts."
        exit 1
    fi

    log "Found distribution directory: $DIST_DIR"
}

# Get version from package.json
get_version() {
    if command -v node >/dev/null 2>&1; then
        VERSION=$(node -p "require('./package.json').version")
    elif command -v jq >/dev/null 2>&1; then
        VERSION=$(jq -r '.version' package.json)
    else
        error "Neither Node.js nor jq found. Cannot read version from package.json"
        exit 1
    fi

    if [ -z "$VERSION" ]; then
        error "Could not determine version from package.json"
        exit 1
    fi

    log "Version: $VERSION"
}

# Generate SHA256 checksum
generate_checksum() {
    local file_path="$1"
    local checksum_file="$2"

    if command -v shasum >/dev/null 2>&1; then
        shasum -a 256 "$file_path" | awk '{print $1}' > "$checksum_file"
    elif command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$file_path" | awk '{print $1}' > "$checksum_file"
    else
        error "Neither shasum nor sha256sum found. Cannot generate checksum."
        exit 1
    fi

    local checksum=$(cat "$checksum_file")
    echo "${checksum}  $(basename "$file_path")" > "$checksum_file"
    log "Generated checksum: $(basename "$checksum_file")"
}

# Create archive from dist directory
create_archive() {
    log "Creating archive from $DIST_DIR directory..."

    # Create bins directory if it doesn't exist
    mkdir -p "$BINS_DIR"

    # Archive name
    ARCHIVE_NAME="${APP_NAME}-web.tar.gz"
    ARCHIVE_PATH="${BINS_DIR}/${ARCHIVE_NAME}"
    CHECKSUM_PATH="${ARCHIVE_PATH}.sha256"

    # Create tar.gz archive
    log "Compressing to $ARCHIVE_NAME..."
    tar -czf "$ARCHIVE_PATH" -C "$DIST_DIR" .

    if [ ! -f "$ARCHIVE_PATH" ]; then
        error "Failed to create archive: $ARCHIVE_PATH"
        exit 1
    fi

    # Get archive size
    local size_bytes=$(stat -f%z "$ARCHIVE_PATH" 2>/dev/null || stat -c%s "$ARCHIVE_PATH" 2>/dev/null)
    local size_mb=$(echo "scale=2; $size_bytes / 1024 / 1024" | bc -l 2>/dev/null || echo "unknown")

    success "Created archive: $ARCHIVE_NAME (${size_mb} MB)"

    # Generate checksum
    log "Generating SHA256 checksum..."
    generate_checksum "$ARCHIVE_PATH" "$CHECKSUM_PATH"

    success "Archive creation complete!"
}

# Upload files to remote server
upload_files() {
    log "Publishing $APP_NAME v$VERSION artifacts to $REMOTE_HOST"

    # Remote paths
    REMOTE_PATH="~/downloads/binaries/${APP_NAME}/v${VERSION}"
    REMOTE_TEMP="${REMOTE_PATH}/.temp"

    # Check if files exist
    if [ ! -f "$ARCHIVE_PATH" ] || [ ! -f "$CHECKSUM_PATH" ]; then
        error "Archive or checksum files not found in $BINS_DIR/"
        exit 1
    fi

    log "Found artifacts to publish:"
    log "  - $(basename "$ARCHIVE_PATH") ($(echo "scale=2; $(stat -f%z "$ARCHIVE_PATH" 2>/dev/null || stat -c%s "$ARCHIVE_PATH") / 1024 / 1024" | bc -l) MB)"
    log "  - $(basename "$CHECKSUM_PATH")"

    # Check if rsync is available
    if ! command -v rsync >/dev/null 2>&1; then
        error "rsync not found. Please install rsync to upload files."
        exit 1
    fi

    # Create remote directories
    log "Setting up remote directories..."
    ssh "${REMOTE_USER}@${REMOTE_HOST}" "mkdir -p ${REMOTE_TEMP} ${REMOTE_PATH}" || {
        error "Failed to create remote directories"
        exit 1
    }

    # Upload files to temp directory
    log "Uploading $(basename "$ARCHIVE_PATH")..."
    rsync -avz --progress --partial "$ARCHIVE_PATH" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_TEMP}/" || {
        error "Failed to upload archive"
        exit 1
    }

    log "Uploading $(basename "$CHECKSUM_PATH")..."
    rsync -avz --progress --partial "$CHECKSUM_PATH" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_TEMP}/" || {
        error "Failed to upload checksum"
        exit 1
    }

    # Move from temp to publish directory (atomic operation)
    log "Moving artifacts from temp to publish directory..."
    ssh "${REMOTE_USER}@${REMOTE_HOST}" "cd ${REMOTE_TEMP} && mv -f * ${REMOTE_PATH}/ && rmdir ${REMOTE_TEMP}" || {
        error "Failed to move files to publish directory"
        exit 1
    }

    # Update latest symlink
    log "Updating latest symlink..."
    ssh "${REMOTE_USER}@${REMOTE_HOST}" "cd ~/downloads/binaries/${APP_NAME} && ln -sfn v${VERSION} latest" || {
        warn "Failed to update 'latest' symlink (non-critical)"
    }

    success "All artifacts published successfully!"
    log "View at: https://${REMOTE_HOST}/binaries/${APP_NAME}/v${VERSION}/"
    log "Latest: https://${REMOTE_HOST}/binaries/${APP_NAME}/latest/"
}

# Cleanup function
cleanup() {
    if [ "$1" != "keep" ]; then
        log "Cleaning up temporary files..."
        rm -rf "$BINS_DIR"
    fi
}

# Main function
main() {
    log "Starting $APP_NAME web archive publishing process..."

    # Trap cleanup on exit
    trap cleanup EXIT

    # Check prerequisites
    check_dist
    get_version

    # Create archive
    create_archive

    # Upload to remote server
    upload_files

    success "Publishing process completed successfully!"
}

# Handle command line arguments
case "${1:-}" in
    --help|-h)
        echo "Usage: $0 [options]"
        echo ""
        echo "Creates and publishes web archive from dist/ directory"
        echo ""
        echo "Options:"
        echo "  --help, -h    Show this help message"
        echo "  --keep        Keep bins/ directory after publishing"
        echo ""
        echo "Prerequisites:"
        echo "  - dist/ directory must exist (run 'npm run build-only' first)"
        echo "  - SSH access to $REMOTE_USER@$REMOTE_HOST"
        echo "  - rsync command available"
        exit 0
        ;;
    --keep)
        trap 'cleanup keep' EXIT
        ;;
esac

# Run main function
main "$@"
