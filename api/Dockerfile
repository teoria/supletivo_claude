# Small production image for the orders API.
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# Install dependencies first, so this layer is cached until package*.json changes.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
