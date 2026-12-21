# syntax=docker/dockerfile:1

FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ARG SITE_URL
ARG CONTACT_EMAIL
ENV SITE_URL=$SITE_URL \
    CONTACT_EMAIL=$CONTACT_EMAIL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000
ARG SITE_URL
ARG CONTACT_EMAIL
ENV SITE_URL=$SITE_URL \
    CONTACT_EMAIL=$CONTACT_EMAIL
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.ts /app/tsconfig.json /app/server.ts ./
COPY --from=build /app/lib ./lib
COPY --from=build /app/content ./content
COPY --from=build /app/assets ./assets
USER node
EXPOSE 3000
CMD ["node_modules/.bin/tsx", "server.ts"]
