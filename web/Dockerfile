# --- ЭТАП 1: Сборка веб-приложения ---
FROM node:20-slim AS builder
WORKDIR /app


# ВАЖНО: пути COPY теперь считаются от КОРНЯ проекта, 
# если мы правильно запустим билд.
COPY web/package*.json ./
RUN npm install

# Копируем содержимое папки web в текущую папку /app
COPY web/ .

# Копируем базу из корня (теперь без ../, так как контекст будет корнем)
COPY cpg.db ./cpg.db

# Путь для сборки Next.js
ENV DATABASE_PATH=/app/cpg.db

RUN npm run build

# --- ЭТАП 2: Финальный образ (Runner) ---
FROM node:20-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV DATABASE_PATH=/app/cpg.db

# Копируем артефакты из билдера
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/cpg.db /app/cpg.db

# Копируем исходники Prometheus из КОРНЯ (они на том же уровне, что и web/)
COPY ./client_golang ./client_golang
COPY ./prometheus-adapter ./prometheus-adapter
COPY ./pushgateway ./pushgateway
COPY ./prometheus ./prometheus

EXPOSE 3000
CMD ["npm", "start"]