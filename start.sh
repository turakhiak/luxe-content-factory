#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

echo ""
echo "  ╔══════════════════════════════════════╗"
echo "  ║   Luxe Content Factory               ║"
echo "  ║   Weird & wonderful luxury news      ║"
echo "  ╚══════════════════════════════════════╝"
echo ""

# Check node
if ! command -v node &>/dev/null; then
  echo "  ✗ Node.js not found. Install it: https://nodejs.org"
  exit 1
fi
echo "  ✓ Node.js $(node -v)"

# Install deps if needed
if [ ! -d "node_modules" ]; then
  echo "  → Installing dependencies..."
  npm install --silent
fi
echo "  ✓ Dependencies installed"

# Init database if needed
if [ ! -f "data/factory.db" ]; then
  echo "  → Setting up database..."
  node scripts/setup-db.js
fi
echo "  ✓ Database ready (data/factory.db)"

# Create .env.local if missing
if [ ! -f ".env.local" ]; then
  cp .env.example .env.local
  echo "  ✓ Created .env.local from template"
else
  echo "  ✓ .env.local exists"
fi

echo ""
echo "  Starting on http://localhost:3333"
echo "  Press Ctrl+C to stop"
echo ""

npx next dev -p 3333
