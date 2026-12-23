# syntax=docker/dockerfile:1.7

FROM node:krypton-alpine AS dependencies
WORKDIR /app

RUN apk add --no-cache libc6-compat python3 \
  && ln -sf python3 /usr/bin/python

COPY package.json yarn.lock ./
RUN HUSKY=0 yarn install --frozen-lockfile && \
  yarn cache clean

FROM node:krypton-alpine AS builder
WORKDIR /app

RUN apk add --no-cache libc6-compat python3 \
  && ln -sf python3 /usr/bin/python

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN mkdir -p public

# Build-time public configuration is mounted without persisting it in an image layer.
ARG BUILD_ENV_DIGEST
RUN --mount=type=secret,id=build_env,required=true \
  test -n "$BUILD_ENV_DIGEST" \
  && . /run/secrets/build_env \
  && yarn build

FROM node:krypton-alpine AS runtime
WORKDIR /app

RUN apk add --no-cache libc6-compat

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=8080

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||'8080')+'/').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]

CMD ["node", "server.js"]
