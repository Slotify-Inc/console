# syntax=docker/dockerfile:1

FROM node:24.22.3-alpine AS build
WORKDIR /app
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --store-dir /pnpm/store
COPY . .
# Inlined in the browser bundle: changing it means rebuilding. Defaults to .env.
ARG VITE_API_URL
RUN pnpm build && cp -rL node_modules/srvx /srvx

FROM node:24.22.3-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080 API_URL=http://api:3000
COPY --from=build /srvx ./node_modules/srvx
COPY --from=build /app/dist ./dist
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s CMD wget -q --spider http://127.0.0.1:8080/login || exit 1
CMD ["node", "node_modules/srvx/bin/srvx.mjs", "serve", "--prod", "--entry", "dist/server/server.js", "--static", "../client"]
