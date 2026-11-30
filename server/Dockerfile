FROM node:24-alpine AS base
WORKDIR /app
ENV DATABASE_URL=file:./dev.db
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
RUN mkdir -p /app/data
ENV NODE_ENV=production \
    PORT=3001 \
    HOST=0.0.0.0 \
    PAYMENT_GATEWAY=local-mock \
    DATABASE_URL=file:/app/data/dev.db
COPY --from=base /app/package*.json ./
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/dist ./dist
COPY --from=base /app/prisma ./prisma
COPY --from=base /app/prisma.config.ts ./prisma.config.ts
EXPOSE 3001
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]