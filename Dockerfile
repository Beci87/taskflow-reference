# ==========================================
# 1. STAGE: Builder (függőségek és ellenőrzés)
# ==========================================
FROM node:24-alpine AS builder

WORKDIR /app

# Dependency manifest másolása a cache kihasználásához
COPY package*.json ./
RUN npm ci --omit=dev 2>/dev/null || npm install --omit=dev --ignore-scripts

# Forráskód és tesztek másolása, majd build-time ellenőrzés
COPY src/ ./src/
COPY tests/ ./tests/
RUN node --check src/server.js && node tests/tasks/createTask.test.js

# ==========================================
# 2. STAGE: Runtime (minimális, non-root image)
# ==========================================
FROM node:24-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production

# Csak a futtatáshoz szükséges artifactok átvétele a builder stage-ből
COPY --from=builder --chown=node:node /app/package.json ./package.json
COPY --from=builder --chown=node:node /app/src ./src

# Biztonsági alapelv: nem-root felhasználó (official node user)
USER node

EXPOSE 3000
CMD ["node", "src/server.js"]
