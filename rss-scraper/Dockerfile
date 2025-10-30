FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

COPY server.js ./
COPY routes ./routes

EXPOSE 3001

CMD ["node", "server.js"]
