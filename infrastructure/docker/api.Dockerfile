FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@12.25.1 --activate
WORKDIR /app

COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages ./packages
COPY apps/api ./apps/api

RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @shiv-shakti/api db:generate
RUN pnpm --filter @shiv-shakti/api build

EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]
