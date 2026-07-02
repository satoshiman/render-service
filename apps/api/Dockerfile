FROM node:20-alpine AS deps
WORKDIR /app
COPY apps/api/package.json ./package.json
COPY packages/shared ./packages/shared
RUN npm install --production

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY apps/api/src ./src
COPY apps/api/package.json ./package.json
COPY packages/shared ./node_modules/@render-service/shared

EXPOSE 3000
USER node
CMD ["node", "src/index.js"]