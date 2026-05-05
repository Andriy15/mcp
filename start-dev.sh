#!/bin/bash

# Real Estate Agency MCP - Development Startup Script
# Usage: ./start-dev.sh

set -e

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "╔═══════════════════════════════════════════════════════════════════════╗"
echo "║   Real Estate Agency MCP - Development Server Startup                 ║"
echo "╚═══════════════════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file not found, copying from .env.example${NC}"
    cp .env.example .env
    echo -e "${GREEN}✅ .env created${NC}"
fi

# Ensure dist directory exists
if [ ! -d "dist" ]; then
    echo -e "${BLUE}📦 Building server...${NC}"
    npm run server:build
    echo -e "${GREEN}✅ Server built${NC}"
fi

# Kill any existing processes
echo -e "${BLUE}🧹 Cleaning up any existing processes...${NC}"
pkill -f "node dist/server.js" 2>/dev/null || true
pkill -f "tsx src/bridge.ts" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
sleep 1

echo ""
echo -e "${GREEN}✅ Ready to start development servers${NC}"
echo ""
echo -e "${BLUE}Starting services in order:${NC}"
echo ""

# Start MCP Server (Terminal 1)
echo -e "${YELLOW}📌 Terminal 1 - MCP Server:${NC}"
echo -e "${BLUE}   $ npm run server:dev${NC}"
echo ""

# Start Bridge (Terminal 2)
echo -e "${YELLOW}📌 Terminal 2 - HTTP Bridge:${NC}"
echo -e "${BLUE}   $ npm run bridge:dev${NC}"
echo ""

# Start Web (Terminal 3)
echo -e "${YELLOW}📌 Terminal 3 - Web Frontend:${NC}"
echo -e "${BLUE}   $ npm run web:dev${NC}"
echo ""

echo -e "${GREEN}ℹ️  Important: Start services in separate terminals in the order above${NC}"
echo -e "${GREEN}   1. MCP Server MUST start first (it provides the service)${NC}"
echo -e "${GREEN}   2. Bridge connects to MCP Server${NC}"
echo -e "${GREEN}   3. Web frontend connects to Bridge${NC}"
echo ""

echo -e "${BLUE}📡 Once running, access:${NC}"
echo -e "${GREEN}   • Web UI:     http://localhost:5173${NC}"
echo -e "${GREEN}   • Bridge API: http://localhost:3003/api${NC}"
echo -e "${GREEN}   • Health:     http://localhost:3003/api/health${NC}"
echo ""

echo -e "${YELLOW}Quick test after all servers are running:${NC}"
echo -e "${BLUE}   curl http://localhost:3003/api/health${NC}"
echo ""
