# Base image: Official lightweight Node.js 20 Linux Alpine image
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy dependency manifests and Prisma schema definitions
COPY package*.json ./
COPY prisma ./prisma/

# Install exact node modules and generate Prisma ORM database client
RUN npm ci
RUN npx prisma generate

# Copy TypeScript config and application source code
COPY tsconfig.json ./
COPY src ./src

# Compile TypeScript to JavaScript (dist/)
RUN npm run build

# Expose Order Microservice & Queue Worker port
EXPOSE 5004

# Push database migrations and start Order Microservice
CMD ["sh", "-c", "npx prisma db push && npm start"]

