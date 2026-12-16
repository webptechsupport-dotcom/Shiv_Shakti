FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@12.25.1 --activate
WORKDIR /app

COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages ./packages
COPY apps/admin ./apps/admin

RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @shiv-shakti/admin build

EXPOSE 3001
CMD ["pnpm", "--filter", "@shiv-shakti/admin", "start"]
