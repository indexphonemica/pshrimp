FROM node:24-slim

WORKDIR /app/packages/server

# Copy package files
COPY packages/server/package.json ./

# Install dependencies directly (not using workspace)
RUN npm install

# Copy server source code
COPY packages/server/src ./src
COPY packages/server/tests ./tests
COPY packages/server/tsconfig.json ./tsconfig.json

# Fail the build if typechecking fails
RUN npm run typecheck

# Expose the server port
EXPOSE 1337

# Start the server
CMD ["npm", "run", "dev"]
