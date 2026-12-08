# syntax=docker/dockerfile:1

FROM oven/bun:1-slim AS base
WORKDIR /app

# Prisma requires OpenSSL and CA certificates in slim Debian images
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# -------------------------------------------------------------
# Stage 1: Install dependencies
# -------------------------------------------------------------
FROM base AS deps
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# -------------------------------------------------------------
# Stage 2: Build Next.js application (MySQL Prisma Client)
# -------------------------------------------------------------
FROM base AS builder
ENV NODE_ENV=production
ENV DATABASE_PROVIDER=mysql
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN bun scripts/sync-db.mjs mysql && bun --bun next build

# -------------------------------------------------------------
# Stage 3: Production runtime
# -------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV DATABASE_PROVIDER=mysql
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/bun.lock ./bun.lock
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/lib ./lib
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/quiz ./quiz

EXPOSE 3000

CMD ["sh", "-c", "bunx prisma db push --skip-generate && bun --bun next start -H 0.0.0.0 -p ${PORT:-3000}"]
