# Quick Start Guide

## Prerequisites
- Node.js 18+ 
- npm or yarn
- Groq API Key (https://console.groq.com)

## Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your Groq API key (if needed)
# Already configured with a working key for development
```

## Running the System

### Development (3 terminals)

**Terminal 1 - MCP Server:**
```bash
npm run server:dev
# Output: Real Estate Agency MCP Server started
```

**Terminal 2 - HTTP Bridge:**
```bash
npm run bridge:dev
# Output: 🚀 MCP HTTP Bridge Server running on http://localhost:3001
```

**Terminal 3 - Web Frontend:**
```bash
npm run web:dev
# Output: ➜  Local:   http://localhost:5173/
```

Then open http://localhost:5173 in your browser.

### Production Build

```bash
# Build everything
npm run server:build
npm run web:build

# Run from dist/
node dist/server.js    # MCP Server
node dist/bridge.js    # HTTP Bridge
```

## API Endpoints

### Health & Status
- `GET /api/health` - Server status
- `GET /api/tools` - List MCP tools

### Client Requests
- `POST /api/requests` - Create request
- `POST /api/requests/:id/match-properties` - Match properties
- `PUT /api/requests/:id/status` - Update status

### AI Features
- `POST /api/ai/analyze-request` - Analyze with AI
- `POST /api/ai/client-recommendations` - Get recommendations

## Features

✅ **Real Estate Agency Management**
- Client request tracking (new → in_progress → completed)
- Property matching based on criteria
- AI-powered analysis and recommendations

✅ **Full MCP Integration**
- 3 MCP Tools for request operations
- 2 Resources for data access
- 1 Prompt for AI analysis

✅ **Type-Safe Backend**
- TypeScript throughout
- Full compilation checking
- Zod validation

✅ **Production Ready**
- ✅ All tests passing
- ✅ Full builds successful
- ✅ Git history clean

## Environment Variables

```bash
GROQ_API_KEY=your_api_key_here
MCP_BRIDGE_PORT=3001
NODE_ENV=development
```

## Troubleshooting

**Bridge won't start?**
- Check GROQ_API_KEY is set in .env
- Verify MCP server is running
- Check port 3001 is available

**Web app not connecting?**
- Verify bridge is running on port 3001
- Check browser console for errors
- Clear cache and reload

**MCP server issues?**
- Ensure dist/server.js exists (run `npm run server:build`)
- Check Node.js version (18+ required)
- Try `npm install` to ensure dependencies

## Project Structure

```
src/
├── server.ts          # MCP Server
├── bridge.ts          # HTTP Bridge
├── client.ts          # CLI Client
├── data/requests.json # Sample data
└── web/               # React frontend
    ├── pages/         # Page components
    ├── components/    # React components
    ├── redux/         # State management
    ├── services/      # API client
    └── types/         # TypeScript types
```

## Next Steps

1. Test the endpoints using curl or Postman
2. Create sample requests through the UI
3. Explore property matching feature
4. Try AI-powered request analysis
5. Integrate with database for persistence

Happy coding! 🚀
