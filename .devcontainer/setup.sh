#!/bin/bash
set -e

echo "=== Setting up Complex Analysis Proof Assistant ==="

# Fix localtime (Lean needs this)
if [ ! -f /etc/localtime ]; then
  echo "Fixing /etc/localtime..."
  sudo ln -sf /usr/share/zoneinfo/UTC /etc/localtime
fi

# Install tzdata noninteractively
sudo DEBIAN_FRONTEND=noninteractive apt-get update -qq
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq tzdata > /dev/null 2>&1

# Install elan (Lean version manager)
echo "Installing Lean 4 via elan..."
curl https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh -sSf | bash -s -- -y --default-toolchain none
export PATH="$HOME/.elan/bin:$PATH"

# Add to shell profile so it persists
echo 'export PATH="$HOME/.elan/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc

# Build the Lean project
echo "Building Lean project..."
cd /workspaces/complex-analysis-tree/lean-project
lake build

echo ""
echo "=== Setup complete! ==="
echo "Open Homework/HW1.lean to start working on proofs."
echo ""
