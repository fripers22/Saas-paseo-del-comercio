FROM node:18-alpine

WORKDIR /app


COPY package.json ./

RUN rm -rf node_modules package-lock.json && \
    npm install --force && \
    npm cache clean --force

COPY . .

EXPOSE 3000

CMD ["npx", "vite", "--host", "0.0.0.0"]