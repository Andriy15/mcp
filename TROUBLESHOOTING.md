# Troubleshooting Guide

## Common Issues & Solutions

### 1. ❌ "Failed to connect to MCP Server"

**Problem:** Bridge is running but can't connect to the MCP server.

**Solution:**
```bash
# Make sure you started the server FIRST in another terminal:
npm run server:dev

# Wait for output: "Real Estate Agency MCP Server started"
# Then start the bridge in a DIFFERENT terminal
npm run bridge:dev
```

**Why?** The bridge expects `dist/server.js` to be running. The order matters:
1. ✅ Terminal 1: `npm run server:dev`
2. ✅ Terminal 2: `npm run bridge:dev` (only after server is running)
3. ✅ Terminal 3: `npm run web:dev`

---

### 2. ❌ "address already in use :::3001" or ":::3003"

**Problem:** Port is already in use from a previous process.

**Solution:**
```bash
# Find and kill process using port 3003
lsof -i :3003 | grep -v COMMAND | awk '{print $2}' | xargs kill -9

# Or for port 3001
lsof -i :3001 | grep -v COMMAND | awk '{print $2}' | xargs kill -9

# Then try starting bridge again
npm run bridge:dev
```

---

### 3. ❌ "GROQ_API_KEY is missing"

**Problem:** Environment variable not set.

**Solution:**
```bash
# Check if .env file exists
cat .env

# If not, create it:
cp .env.example .env

# Verify it has GROQ_API_KEY set
grep GROQ_API_KEY .env
```

---

### 4. ❌ "Cannot find module './data/requests.json'"

**Problem:** Data file is missing.

**Solution:**
```bash
# Check if file exists
ls -la src/data/requests.json

# If missing, rebuild server
npm run server:build
```

---

### 5. ❌ Web app shows "Failed to connect to API"

**Problem:** Web can't reach bridge at localhost:3003.

**Solution:**
1. Make sure bridge is running: Check for "🚀 MCP HTTP Bridge Server running"
2. Check port in VITE config: Should connect to `localhost:3003`
3. Check browser console for exact error
4. Try manually: `curl http://localhost:3003/api/health`

**Expected response:**
```json
{
  "status": "connected",
  "timestamp": "2026-05-04T..."
}
```

---

### 6. ❌ "dist/server.js not found"

**Problem:** Server hasn't been built.

**Solution:**
```bash
npm run server:build
# Then start: npm run server:dev
```

---

### 7. ❌ TypeScript Compilation Error

**Problem:** `npm run server:build` fails.

**Solution:**
```bash
# Check for errors
npx tsc --noEmit

# See what changed
git status

# Rebuild from clean state
npm run server:build
```

---

## Startup Checklist

Before starting, verify:

- [ ] `.env` file exists and has `GROQ_API_KEY`
- [ ] `dist/server.js` exists (run `npm run server:build` if not)
- [ ] Port 3003 is free (nothing running on it)
- [ ] Node.js 18+ installed: `node --version`
- [ ] Dependencies installed: `npm install`

## Quick Health Check

Test each service:

```bash
# 1. Test MCP Server (must be running in Terminal 1)
# Look for: "Real Estate Agency MCP Server started"

# 2. Test Bridge connection
curl http://localhost:3003/api/health
# Expected: {"status":"connected","timestamp":"..."}

# 3. Test Web app
open http://localhost:5173
# Should load without errors
```

## Still Having Issues?

1. **Check all 3 terminals are running:**
   - Terminal 1: `npm run server:dev`
   - Terminal 2: `npm run bridge:dev`
   - Terminal 3: `npm run web:dev`

2. **Check the output of each terminal:**
   - Server: "Real Estate Agency MCP Server started"
   - Bridge: "✅ Connected to MCP Server" and "🚀 MCP HTTP Bridge Server running"
   - Web: "➜  Local:   http://localhost:5173/"

3. **Verify no conflicting processes:**
   ```bash
   # Check what's running on port 3003
   lsof -i :3003
   
   # Check what's running on port 5173
   lsof -i :5173
   ```

4. **Try killing everything and starting fresh:**
   ```bash
   # Kill all node processes
   killall node
   
   # Start fresh in 3 terminals
   npm run server:dev    # Terminal 1
   npm run bridge:dev    # Terminal 2
   npm run web:dev       # Terminal 3
   ```

## Getting Help

If issues persist:
1. Check terminal output for specific error messages
2. Review git log to see recent changes: `git log --oneline -5`
3. Verify files were not accidentally deleted: `ls src/server.ts src/bridge.ts src/web/`
4. Rebuild everything: `npm run server:build && npm run web:build`
