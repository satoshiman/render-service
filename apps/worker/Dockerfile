FROM node:20-alpine AS deps
WORKDIR /app
COPY apps/worker/package.json ./package.json
COPY packages/shared ./packages/shared
RUN npm install --production

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY apps/worker/src ./src
COPY apps/worker/package.json ./package.json
COPY packages/shared ./node_modules/@render-service/shared

USER node
CMD ["node", "src/index.js"]