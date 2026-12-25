FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies required for sharp / canvas if needed
RUN apk add --no-cache libc6-compat

# Copy package files
COPY package.json ./
COPY prisma ./prisma/

# Install dependencies and generate Prisma Client
RUN npm install
RUN npx prisma generate

# Copy source code
COPY . .

# Run bot
CMD ["npm", "start"]

