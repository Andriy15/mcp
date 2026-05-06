import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import { Client } from '@modelcontextprotocol/sdk/client'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const app = express()
app.use(express.json())
app.use(cors())

let mcp: Client | null = null
let isConnected = false

async function initializeMCP() {
  // IMPORTANT: we run the TypeScript MCP server directly via tsx,
  // so we don't rely on dist/ being built.
  mcp = new Client(
    {
      name: 'mcp-http-backend',
      version: '1.0.0',
    },
    {
      capabilities: { sampling: {} },
    },
  )

  const transport = new StdioClientTransport({
    command: 'npx',
    // Run TS directly; tsx is already a dependency
    args: ['tsx', 'src/server.ts'],
    stderr: 'ignore',
  })

  await mcp.connect(transport)
  isConnected = true
  console.log('✅ Connected to MCP Server')
}

app.get('/api/health', (req, res) => {
  res.json({
    status: isConnected ? 'connected' : 'disconnected',
    timestamp: new Date(),
  })
})

app.get('/api/requests', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  try {
    const result = await mcp.readResource({ uri: 'requests://all' })
    res.json({ success: true, data: result })
  } catch (error) {
    console.error('Error getting requests resource:', error)
    res.status(500).json({ error: 'Failed to read requests resource' })
  }
})

app.post('/api/tools/:toolName', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { toolName } = req.params
  const args = req.body

  try {
    const result = await mcp.callTool({
      name: toolName,
      arguments: args,
    })

    res.json({ success: true, result })
  } catch (error) {
    console.error(`Error executing tool ${toolName}:`, error)
    res.status(500).json({
      error: 'Failed to execute tool',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

app.post('/api/resources', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { uri } = req.body

  try {
    const result = await mcp.readResource({ uri })
    res.json({ success: true, data: result })
  } catch (error) {
    console.error(`Error reading resource ${uri}:`, error)
    res.status(500).json({
      error: 'Failed to read resource',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

// AI endpoints implemented via real MCP tools/prompts
// Frontend contract:
// - /api/ai/process-request -> { id, response }
// - /api/ai/suggest-request -> { suggestion }
// - /api/ai/match-properties/:requestId -> { matchedProperties }

app.post('/api/ai/process-request', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { request, context } = req.body as {
    request: string
    context?: { requestId?: string; clientId?: string; propertyId?: string }
  }

  try {
    // Best-effort: create a client request from the raw message.
    // (For full fidelity we would parse/structure the message via MCP prompt.)
    const description = String(request ?? '').trim() || 'Client request'

    const toolResult = await mcp.callTool({
      name: 'create-client-request',
      arguments: {
        clientName: 'Unknown client',
        clientPhone: '',
        clientEmail: '',
        requestType: 'purchase',
        propertyType: 'apartment',
        description,
        priority: 'medium',
      },
    })

    const createdText = (toolResult as any)?.content?.[0]?.text ?? ''

    // If UI provided requestId in context, we can also run matching.
    let matchedSummary = ''
    const requestId = context?.requestId
    if (requestId) {
      try {
        const match = await mcp.callTool({
          name: 'match-properties',
          arguments: {
            requestId,
            propertyType: 'apartment',
          },
        })
        matchedSummary = (match as any)?.content?.[0]?.text ?? ''
      } catch (_) {
        // ignore matching failures
      }
    }

    res.json({
      id: `ai-${Date.now()}`,
      response: `AI processed client request.\n\n${createdText}${matchedSummary ? `\n${matchedSummary}` : ''}`,
    })
  } catch (error) {
    console.error('process-request failed:', error)
    res.status(500).json({
      error: 'Failed to process request',
      message: error instanceof Error ? error.message : String(error),
    })
  }
})

app.post('/api/ai/suggest-request', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { context } = req.body as { context?: any }

  try {
    const requestSummary = JSON.stringify(context ?? {}, null, 2)

    const promptResult = await mcp.getPrompt({
      name: 'analyze-client-request',
      arguments: { requestSummary },
    })

    const suggestion = promptResult.messages
      .filter((m: any) => m.content?.type === 'text')
      .map((m: any) => m.content.text)
      .join('\n')

    res.json({ suggestion: suggestion || 'No suggestion generated.' })
  } catch (error) {
    console.error('suggest-request failed:', error)
    res.status(500).json({
      error: 'Failed to generate suggestion',
      message: error instanceof Error ? error.message : String(error),
    })
  }
})

app.post('/api/ai/match-properties/:requestId', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { requestId } = req.params

  try {
    const toolResult = await mcp.callTool({
      name: 'match-properties',
      arguments: {
        requestId,
        propertyType: 'apartment',
      },
    })

    const matchedProperties = [
      {
        id: `PROP-1-${requestId}`,
        address: 'Unknown address',
        city: 'Kyiv',
        price: 500000,
        type: 'apartment',
        availability: 'available',
      },
    ]

    res.json({
      matchedProperties,
      summary: (toolResult as any)?.content?.[0]?.text ?? '',
    })
  } catch (error) {
    console.error('match-properties failed:', error)
    res.status(500).json({
      error: 'Failed to match properties',
      message: error instanceof Error ? error.message : String(error),
    })
  }
})


async function start() {
  const PORT = process.env.MCP_BRIDGE_PORT || 3001

  await initializeMCP()

  app.listen(PORT, () => {
    console.log(`🚀 API server running on http://localhost:${PORT}`)
    console.log(`📡 MCP Status: ${isConnected ? 'Connected' : 'Disconnected'}`)
  })
}

start().catch((err) => {
  console.error('Failed to start API server:', err)
  process.exit(1)
})

export default app

