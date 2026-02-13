#!/bin/bash
set -e

echo "=== Setting up Complex Analysis Proof Assistant ==="

# Install elan (Lean version manager)
echo "Installing Lean 4 via elan..."
curl https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh -sSf | bash -s -- -y --default-toolchain none
export PATH="$HOME/.elan/bin:$PATH"

# Add to shell profile so it persists
echo 'export PATH="$HOME/.elan/bin:$PATH"' >> ~/.bashrc

# Install the toolchain specified in lean-toolchain
echo "Installing Lean toolchain..."
cd lean-project
lake update

echo "Building Lean project..."
lake build

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Open Homework/HW1.lean to start working."
echo "The Knowledge Graph is at http://localhost:3002"
echo ""
