# syntax=docker/dockerfile:1.7
# =============================================================================
# connect - Frontend container (optional)
# =============================================================================
# This image exists for anyone who wants to serve the built frontend from a
# container. For production, the standard deploy path is:
#   npm run build -> gsutil rsync dist/ -> gs://bucket -> Cloud CDN
# and this Dockerfile is never built. Keep it for parity with the backend
# and for anyone running the full stack in docker-compose.
# =============================================================================

# Stage 1: build
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# Stage 2: serve
FROM nginx:1.27-alpine AS runtime

COPY --from=builder /app/dist /usr/share/nginx/html

# SPA fallback: every unknown path serves index.html so client routing works.
RUN printf '%s\n' \
    'server {' \
    '  listen 80;' \
    '  server_name _;' \
    '  root /usr/share/nginx/html;' \
    '  index index.html;' \
    '  location / { try_files $uri $uri/ /index.html; }' \
    '  location /assets/ {' \
    '    expires 1y;' \
    '    add_header Cache-Control "public, immutable";' \
    '  }' \
    '}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
