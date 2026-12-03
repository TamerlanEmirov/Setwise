
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN DATABASE_URL="postgresql://user:password@localhost:5432/tempdb" npx prisma generate

RUN npm run build

EXPOSE 5000

CMD ["npm", "start"]
