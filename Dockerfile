FROM node:20-alpine

WORKDIR /app

# Copy dependency definitions
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies and generate Prisma client
RUN npm ci
RUN npx prisma generate

# Copy source code and config
COPY tsconfig.json ./
COPY src ./src

# Build TypeScript to dist/
RUN npm run build

EXPOSE 5001

# Run Prisma db push and start the server
CMD ["sh", "-c", "npx prisma db push && npm start"]
