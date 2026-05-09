# Stage 1: Builder
FROM node:20-alpine AS builder
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Runner
FROM node:20-alpine AS runner
RUN apk add --no-cache python3 make g++
WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/src ./src
COPY --from=builder /app/migrations ./migrations
COPY --from=builder /app/prompts ./prompts
COPY --from=builder /app/package.json ./
COPY --from=builder /app/tsconfig*.json ./
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/next-env.d.ts ./

RUN mkdir -p auth data tmp

EXPOSE 3000

CMD ["npm", "run", "start"]
