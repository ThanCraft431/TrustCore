FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY package-lock.json ./
COPY app.css ./
RUN npm install

COPY server.js ./
COPY index.html ./
COPY styles.css ./
COPY app.js ./
COPY Logo.png ./
RUN npm run build:css

ENV PORT=3000
ENV DATA_DIR=/data

RUN mkdir -p /data

EXPOSE 3000

CMD ["npm", "start"]
