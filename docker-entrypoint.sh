#!/bin/sh
set -e

# Generate config.json from environment variables in /tmp (writable even in read-only K8s)
cat > /tmp/config.json <<EOF
{
  "api_url": "${API_URL:-}",
  "hapihub_url": "${HAPIHUB_URL:-}"
}
EOF

echo "Generated /tmp/config.json with:"
echo "  api_url: ${API_URL:-<not set>}"
echo "  hapihub_url: ${HAPIHUB_URL:-<not set>}"

# Execute Caddy
exec "$@"
