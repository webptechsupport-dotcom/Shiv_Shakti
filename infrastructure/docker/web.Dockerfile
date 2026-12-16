FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@12.25.1 --activate
WORKDIR /app

COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages ./packages
COPY apps/web ./apps/web

RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @shiv-shakti/web build

EXPOSE 3000
CMD ["pnpm", "--filter", "@shiv-shakti/web", "start"]
