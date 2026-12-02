#!/usr/bin/env bash
set -euo pipefail

: "${APP_KEY:?APP_KEY must be configured in Render}"

APP_PORT="${PORT:-10000}"

sed -i \
    "s/^Listen 80$/Listen ${APP_PORT}/" \
    /etc/apache2/ports.conf

sed -i \
    "s/<VirtualHost \*:80>/<VirtualHost *:${APP_PORT}>/" \
    /etc/apache2/sites-available/000-default.conf

php artisan config:clear
php artisan migrate --force
php artisan config:cache
php artisan view:cache

exec apache2-foreground