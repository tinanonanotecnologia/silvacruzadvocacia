FROM node:24-alpine

WORKDIR /app
ENV NODE_ENV=production PORT=8080
ARG SITE_ORIGIN=https://www.silvacruzadvocacia.com.br
ENV SITE_ORIGIN=$SITE_ORIGIN

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

COPY preparar-publicacao.mjs servidor.mjs ./
COPY api ./api
COPY lib ./lib
COPY blog ./blog
COPY dist ./dist
RUN node preparar-publicacao.mjs "$SITE_ORIGIN"

RUN install -d -m 0700 -o node -g node /app/admin-data && touch /app/admin-data/.keep
ENV ADMIN_DATA_DIR=/app/admin-data

USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/', { signal: AbortSignal.timeout(3500) }).then(response => process.exit(response.ok ? 0 : 1), () => process.exit(1));"]
CMD ["node", "servidor.mjs"]
