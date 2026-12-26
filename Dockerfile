# 1. Alap image: Node 24 LTS Alpine (kis méretű, biztonságos futtatókörnyezet)
FROM node:24-alpine

# 2. Munkakönyvtár beállítása a konténeren belül
WORKDIR /app

# 3. Dependency manifest másolása a forráskód ELÉ (Docker layer cache optimalizálás)
COPY package*.json ./
RUN npm ci --omit=dev 2>/dev/null || npm install --omit=dev --ignore-scripts

# 4. Alkalmazás forráskódjának bemásolása (.dockerignore kizárja a titkokat és felesleges fájlokat)
COPY src/ ./src/

# 5. Alapértelmezett runtime port dokumentálása és nem-root felhasználó (node) használata
EXPOSE 3000
USER node

# 6. Konténer indítási parancs
CMD ["node", "src/server.js"]
