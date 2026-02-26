# Use official Node.js LTS image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install --production --legacy-peer-deps

#For Demo 


# Copy source code
COPY . .

# Expose port (default Express port)
EXPOSE 4000

# Entrypoint script to run migrations and seed, then start the server
COPY docker-entrypoint.sh ./
RUN chmod +x ./docker-entrypoint.sh
ENTRYPOINT ["./docker-entrypoint.sh"]
