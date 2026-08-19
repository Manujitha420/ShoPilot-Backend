# Base image: Official lightweight Node.js 20 Linux Alpine image
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /app

# Copy dependency manifests and install dependencies efficiently
COPY package*.json ./
RUN npm ci

# Copy TypeScript configuration and source code
COPY tsconfig.json ./
COPY src ./src

# Compile TypeScript code to production JavaScript (dist/)
RUN npm run build

# Expose API Gateway HTTP port
EXPOSE 5000

# Start production API Gateway server (node dist/index.js)
CMD ["npm", "start"]

