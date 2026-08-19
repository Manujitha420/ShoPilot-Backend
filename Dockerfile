# Monolithic / Standalone Fallback Dockerfile
# Purpose: Containerizes the root monolithic backend application for standalone or
# single-container deployments outside of the microservice architecture.
FROM node:20-alpine

WORKDIR /app

# Copy dependency definitions and database schema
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

# Expose backend HTTP port
EXPOSE 5001

# Run Prisma db push to apply database schema and start the server
CMD ["sh", "-c", "npx prisma db push && npm start"]

