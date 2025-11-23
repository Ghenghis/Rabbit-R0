# Rabbit R1 Hub - Docker Container
FROM nginx:alpine

# Install Node.js for build tools (optional)
RUN apk add --no-cache nodejs npm

# Set working directory
WORKDIR /usr/share/nginx/html

# Copy all project files
COPY index.html .
COPY js/ ./js/
COPY css/ ./css/
COPY assets/ ./assets/
COPY data/ ./data/

# Copy nginx configuration
COPY docker/nginx.conf /etc/nginx/nginx.conf

# Set permissions
RUN chmod -R 755 /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]