# Complex Analysis Proof Assistant
# Multi-stage build: Lean 4 + mathlib + our proxy + library server

FROM ubuntu:22.04 AS base

# System deps
RUN apt-get update && apt-get install -y \
    curl git build-essential python3 \
    nodejs npm \
    && rm -rf /var/lib/apt/lists/*

# Install elan (Lean version manager)
RUN curl https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh -sSf | \
    bash -s -- -y --default-toolchain none
ENV PATH="/root/.elan/bin:${PATH}"

# Install Lean 4 (pinned version for stability)
RUN elan toolchain install leanprover/lean4:v4.8.0
RUN elan default leanprover/lean4:v4.8.0

# ─── Application setup ─────────────────────────────────

WORKDIR /app

# Install Node.js dependencies
COPY package.json tsconfig.json ./
RUN npm install

# Copy source
COPY src/ src/

# Build TypeScript
RUN npx tsc

# Copy Lean project files
COPY lean-project/ lean-project/
COPY config/ config/

# Initialize the library database
RUN node -e "
  const { LibraryDB } = require('./dist/library/db');
  const { seedDatabase } = require('./dist/library/seed');
  const db = new LibraryDB('./library.db');
  seedDatabase(db);
  db.close();
  console.log('Database seeded.');
"

# Expose ports
# 3001: Library API server
# 3002: Graph panel (static files)
EXPOSE 3001 3002

# Start script
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

ENTRYPOINT ["/docker-entrypoint.sh"]
