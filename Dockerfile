# ZepKart production image (for Railway / Render / Fly.io / any VPS).
# Vercel deploys don't need this file — Vercel builds the Next.js app itself.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build-time only; runtime secrets come from the host environment.
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S zepkart && adduser -S zepkart -G zepkart
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
USER zepkart
EXPOSE 3000
CMD ["node", "server.js"]
