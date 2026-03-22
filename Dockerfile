FROM --platform=linux/arm64 public.ecr.aws/docker/library/node:20.20.0-slim AS builder
WORKDIR /app

# Create non-root user for builder stage
RUN groupadd -r builder && useradd -r -g builder builder

COPY package*.json ./
RUN npm install
COPY . .
RUN npm rebuild sharp --force && npm rebuild lightningcss --force
RUN npm run build

# Fix ownership before switching user
RUN chown -R builder:builder /app

USER builder

FROM --platform=linux/arm64 public.ecr.aws/docker/library/node:20.20.0-slim
WORKDIR /app
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next .next
COPY --from=builder /app/public public

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs && \
    chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000
CMD ["npm", "run", "start"]