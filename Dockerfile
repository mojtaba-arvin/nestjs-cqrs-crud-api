# Stage 1: Build the application
FROM node:18-alpine as builder

# Set working directory
WORKDIR /app

# Enable pnpm
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate

# Copy only necessary files for dependency installation
COPY package.json pnpm-lock.yaml nest-cli.json tsconfig*.json ./
COPY prisma/schema.prisma ./prisma/schema.prisma

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source files
COPY src ./src
COPY test ./test

# Build the application
RUN pnpm build

# Generate Prisma client (migrations will run on app startup)
RUN pnpm prisma generate

# Stage 2: Run the application
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Enable pnpm
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate

# Copy built artifacts from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./
COPY --from=builder /app/pnpm-lock.yaml ./
COPY --from=builder /app/prisma ./prisma

# Create non-root user
RUN addgroup -S appgroup && \
    adduser -S appuser -G appgroup && \
    chown -R appuser:appgroup /app

# Switch to non-root user
USER appuser

# Health check
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# Expose port
EXPOSE 3000

# Start the application (will run migrations on startup)
CMD ["sh", "-c", "pnpm prisma migrate deploy && pnpm start:prod"]