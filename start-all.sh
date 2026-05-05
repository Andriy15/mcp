#!/bin/bash

# Start all services in separate terminals
# Real Estate Agency MCP System

echo "🚀 Starting Real Estate Agency MCP System..."

# Terminal 1: MCP Server
osascript -e 'tell app "Terminal" to do script "cd /Users/andrijcikulaj/Documents/mcp-practic && npm run server:dev"'
sleep 2

# Terminal 2: HTTP Bridge
osascript -e 'tell app "Terminal" to do script "cd /Users/andrijcikulaj/Documents/mcp-practic && npm run bridge:dev"'
sleep 2

# Terminal 3: Web Frontend
osascript -e 'tell app "Terminal" to do script "cd /Users/andrijcikulaj/Documents/mcp-practic && npm run web:dev"'

echo "✅ All services started!"
echo ""
echo "📍 Web Frontend: http://localhost:5173"
echo "🔌 MCP Server: Running on stdio"
echo "🌉 HTTP Bridge: http://localhost:3001"
echo ""
echo "Check the new Terminal windows for logs"
