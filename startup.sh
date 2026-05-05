#!/bin/bash

# Real Estate Agency MCP - Complete Startup Script
# Run this script to start all services properly

set -e

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║     Real Estate Agency MCP System - Complete Startup          ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Check Node.js version
echo "📋 Checking environment..."
NODE_VERSION=$(node --version)
echo "✅ Node.js $NODE_VERSION"

# Build everything
echo ""
echo "🔨 Building server and web..."
npm run server:build > /dev/null 2>&1
echo "✅ Server built (dist/server.js)"
npm run web:build > /dev/null 2>&1
echo "✅ Web app built (dist/web/)"

# Verify dist files exist
if [ ! -f "dist/server.js" ]; then
  echo "❌ Error: dist/server.js not found"
  exit 1
fi

echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║              STARTING SERVICES                                 ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

echo "🚀 Starting services in 3 terminals:"
echo ""
echo "Instructions:"
echo "1️⃣  Open Terminal 1 and run:"
echo "   npm run server:dev"
echo ""
echo "2️⃣  Open Terminal 2 and run:"
echo "   npm run bridge:dev"
echo ""
echo "3️⃣  Open Terminal 3 and run:"
echo "   npm run web:dev"
echo ""
echo "Then open: http://localhost:5173"
echo ""
echo "⚠️  IMPORTANT: Start in this order:"
echo "   1. Server (Terminal 1) - waits for 'Server started''"
echo "   2. Bridge (Terminal 2) - waits for 'Connected to MCP Server'"
echo "   3. Web (Terminal 3) - waits for 'Local: http://localhost:5173'"
echo ""
echo "═══════════════════════════════════════════════════════════════"
