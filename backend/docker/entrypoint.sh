#!/bin/sh
set -e

cd /var/www/html

# Write .env from Docker env vars (overwrites scaffold default)
cat > .env << EOF
APP_NAME="Leymaken ERP Manager"
APP_ENV=${APP_ENV:-production}
APP_KEY=${APP_KEY:-}
APP_DEBUG=${APP_DEBUG:-false}
APP_URL=${APP_URL:-https://erp-manager.leymaken.com}

LOG_CHANNEL=stderr
LOG_LEVEL=${LOG_LEVEL:-error}

DB_CONNECTION=mysql
DB_HOST=${DB_HOST:-leymaken_mysql}
DB_PORT=${DB_PORT:-3306}
DB_DATABASE=${DB_DATABASE:-leymaken_erp_manager}
DB_USERNAME=${DB_USERNAME:-root}
DB_PASSWORD=${DB_PASSWORD:-}

CACHE_STORE=file
SESSION_DRIVER=file
SESSION_LIFETIME=120

SANCTUM_STATEFUL_DOMAINS=${SANCTUM_STATEFUL_DOMAINS:-erp-manager.leymaken.com,localhost:5174}
EOF

# Generate APP_KEY if not provided
if [ -z "$APP_KEY" ]; then
    echo "No APP_KEY set — generating one (set APP_KEY in Coolify to persist it)"
    php artisan key:generate --force
fi

# Run migrations
php artisan optimize:clear
php artisan migrate --force --no-interaction 2>&1 || echo "Migration warning (non-fatal)"

# Cache for performance
php artisan config:cache
php artisan route:cache

echo "✓ ERP Manager API ready"
exec /usr/bin/supervisord -c /etc/supervisord.conf
