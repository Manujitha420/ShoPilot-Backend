# Base image: Official lightweight Node.js 20 Linux Alpine image
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy dependency manifests and install packages
COPY package*.json ./
RUN npm ci

# Copy TypeScript config and application source code
COPY tsconfig.json ./
COPY src ./src

# Compile TypeScript to JavaScript (dist/)
RUN npm run build

# Expose AI & WebSockets Microservice port
EXPOSE 5005

# Start AI Microservice server
CMD ["npm", "start"]

