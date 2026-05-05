/**
 * MCP HTTP Bridge Server
 * 
 * This server acts as an HTTP adapter between the React frontend and the Real Estate Agency MCP server.
 * It converts HTTP requests to MCP protocol and vice versa.
 * Handles client request management, property matching, and AI-powered suggestions.
 * 
 * Run this alongside the MCP server to enable frontend integration.
 */

import express, { Express } from 'express'
import 'dotenv/config'
import cors from 'cors'
import { Client } from '@modelcontextprotocol/sdk/client'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { Groq } from 'groq-sdk'

const app: Express = express()
app.use(express.json())
app.use(cors())

// Initialize MCP client
let mcp: Client | null = null
let isConnected = false

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

/**
 * Initialize MCP connection
 */
async function initializeMCP() {
  try {
    mcp = new Client(
      {
        name: 'mcp-http-bridge',
        version: '1.0.0',
      },
      {
        capabilities: { sampling: {} },
      }
    )

    const transport = new StdioClientTransport({
      command: 'node',
      args: ['dist/server.js'],
      stderr: 'ignore',
    })

    await mcp.connect(transport)
    isConnected = true
    console.log('✅ Connected to MCP Server')
  } catch (error) {
    console.error('❌ Failed to connect to MCP Server:', error)
    isConnected = false
  }
}

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: isConnected ? 'connected' : 'disconnected',
    timestamp: new Date(),
  })
})

/**
 * List available tools
 */
app.get('/api/tools', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  try {
    const { tools } = await mcp.listTools()
    res.json({ tools })
  } catch (error) {
    res.status(500).json({ error: 'Failed to list tools' })
  }
})

/**
 * Execute MCP tool
 */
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

/**
 * Get MCP resource
 */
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

/**
 * Create Client Request via MCP tool
 */
app.post('/api/requests', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { clientName, clientPhone, clientEmail, requestType, propertyType, description, priority } = req.body

  try {
    const result = await mcp.callTool({
      name: 'create-client-request',
      arguments: { clientName, clientPhone, clientEmail, requestType, propertyType, description, priority },
    })

    res.json({ success: true, result })
  } catch (error) {
    console.error('Error creating client request:', error)
    res.status(500).json({ error: 'Failed to create client request' })
  }
})

/**
 * Match properties to client request
 */
app.post('/api/requests/:requestId/match-properties', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { requestId } = req.params
  const { propertyType, maxPrice, city } = req.body

  try {
    const result = await mcp.callTool({
      name: 'match-properties',
      arguments: { requestId, propertyType, maxPrice, city },
    })

    res.json({ success: true, result })
  } catch (error) {
    console.error('Error matching properties:', error)
    res.status(500).json({ error: 'Failed to match properties' })
  }
})

/**
 * Update request status
 */
app.put('/api/requests/:requestId/status', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { requestId } = req.params
  const { status, notes } = req.body

  try {
    const result = await mcp.callTool({
      name: 'update-request-status',
      arguments: { requestId, status, notes },
    })

    res.json({ success: true, result })
  } catch (error) {
    console.error('Error updating request status:', error)
    res.status(500).json({ error: 'Failed to update request status' })
  }
})

/**
 * Analyze client request with AI using MCP prompt
 */
app.post('/api/ai/analyze-request', async (req, res) => {
  const { requestSummary } = req.body

  try {
    if (mcp && isConnected) {
      const { prompts } = await mcp.listPrompts()
      const analyzePrompt = prompts.find((p) => p.name === 'analyze-client-request')

      if (analyzePrompt) {
        const promptMessages = await mcp.getPrompt({
          name: 'analyze-client-request',
          arguments: { requestSummary },
        })

        // Use Groq to process the prompt
        const completion = await groq.chat.completions.create({
          model: 'llama-3.3-70b-versatile',
          messages: promptMessages.messages as any,
          max_tokens: 1024,
        })

        const analysis = completion.choices[0]?.message?.content || 'Unable to analyze request'

        res.json({ success: true, analysis })
        return
      }
    }

    // Fallback: simple analysis without MCP
    const fallbackAnalysis = `Request Summary: ${requestSummary}\n\nRecommendations: This request needs further analysis by an agent.`
    res.json({ success: true, analysis: fallbackAnalysis })
  } catch (error) {
    console.error('Error analyzing request:', error)
    res.status(500).json({ error: 'Failed to analyze request' })
  }
})

/**
 * Process client request with AI
 */
app.post('/api/ai/process-request', async (req, res) => {
  const { request, context } = req.body

  try {
    // Use Groq to process the request
    const completion = await groq.chat.completions.create({
      model: 'mixtral-8x7b-32768',
      messages: [
        {
          role: 'system',
          content: `You are an AI assistant for a real estate agency. Help with task management, client relations, and property operations. Context: ${JSON.stringify(context || {})}`,
        },
        {
          role: 'user',
          content: request,
        },
      ],
      max_tokens: 1000,
    })

    const response = completion.choices[0]?.message?.content || 'Unable to process request'

    res.json({
      success: true,
      id: `response-${Date.now()}`,
      response,
      toolUsed: 'groq-ai',
    })
  } catch (error) {
    console.error('Error processing request:', error)
    res.status(500).json({ error: 'Failed to process request' })
  }
})

/**
 * Suggest task from AI suggestion
 */
app.post('/api/ai/suggest-task', async (req, res) => {
  const { suggestion } = req.body

  try {
    const completion = await groq.chat.completions.create({
      model: 'mixtral-8x7b-32768',
      messages: [
        {
          role: 'system',
          content: `Extract task details from the suggestion and return JSON with: title, description, priority (low/medium/high/urgent), tags (array of strings)`,
        },
        {
          role: 'user',
          content: suggestion,
        },
      ],
      max_tokens: 500,
    })

    const content = completion.choices[0]?.message?.content || '{}'
    const taskData = JSON.parse(content)

    res.json({
      success: true,
      title: taskData.title || 'New Task',
      description: taskData.description || suggestion,
      priority: taskData.priority || 'medium',
      tags: taskData.tags || [],
    })
  } catch (error) {
    console.error('Error suggesting task:', error)
    res.status(500).json({ error: 'Failed to suggest task' })
  }
})

/**
 * Get client recommendations
 */
app.post('/api/ai/client-recommendations', async (req, res) => {
  const { clientId } = req.body

  try {
    const completion = await groq.chat.completions.create({
      model: 'mixtral-8x7b-32768',
      messages: [
        {
          role: 'system',
          content: `You are a real estate agency AI. For client ${clientId}, provide 3-5 actionable recommendations for follow-up, property suggestions, or engagement opportunities. Return as a JSON array of strings.`,
        },
        {
          role: 'user',
          content: `Provide recommendations for client ${clientId}`,
        },
      ],
      max_tokens: 500,
    })

    const content = completion.choices[0]?.message?.content || '[]'
    const recommendations = JSON.parse(content)

    res.json({
      success: true,
      recommendations: Array.isArray(recommendations) ? recommendations : [],
    })
  } catch (error) {
    console.error('Error getting recommendations:', error)
    res.status(500).json({ error: 'Failed to get recommendations' })
  }
})

/**
 * Start server
 */
async function startServer() {
  const PORT = process.env.MCP_BRIDGE_PORT || 3001

  await initializeMCP()

  app.listen(PORT, () => {
    console.log(`🚀 MCP HTTP Bridge Server running on http://localhost:${PORT}`)
    console.log(`📡 MCP Status: ${isConnected ? 'Connected' : 'Disconnected'}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start server:', error)
  process.exit(1)
})

export default app
