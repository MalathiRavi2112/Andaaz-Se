FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

RUN npm install --prefix server --omit=dev && npm install --prefix client

COPY server ./server
COPY client ./client

RUN npm run build --prefix client && rm -rf client/node_modules

ENV NODE_ENV=production
ENV SERVE_CLIENT=true
ENV PORT=5000

EXPOSE 5000

CMD ["npm", "start"]
