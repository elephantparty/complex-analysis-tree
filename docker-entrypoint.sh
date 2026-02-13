#!/bin/bash
set -e

echo "Starting Complex Analysis Proof Assistant..."

# Start the library API server in the background
echo "Starting library server on :3001..."
LIBRARY_DB_PATH=/app/library.db node /app/dist/library/server.js &

# Serve the graph panel as static files
echo "Starting graph panel on :3002..."
npx serve /app/src/graph-panel -l 3002 -s &

echo ""
echo "==================================="
echo "  Complex Analysis Proof Assistant"
echo "==================================="
echo ""
echo "  Library API:    http://localhost:3001"
echo "  Knowledge Graph: http://localhost:3002"
echo ""
echo "  To use the LSP proxy in VS Code, configure"
echo "  your lean4 extension to use:"
echo "    LIBRARY_DB_PATH=/app/library.db node /app/dist/proxy/index.js"
echo "  as the Lean server command."
echo ""

# Keep container running
wait
