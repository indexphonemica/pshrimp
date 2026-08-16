FROM node:24-slim

WORKDIR /app/packages/client

# Copy package files
COPY packages/client/package.json ./

# Install dependencies directly (not using workspace)
RUN npm install

# Copy client source code
COPY packages/client/src ./src
COPY packages/client/public ./public

# Expose the client port
EXPOSE 3000

# Start the development server
CMD ["npm", "start"]
