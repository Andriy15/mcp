import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import { Client } from '@modelcontextprotocol/sdk/client'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import Groq from 'groq-sdk'

const app = express()
app.use(express.json())
app.use(cors())

const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'

let mcp: Client | null = null
let isConnected = false

async function initializeMCP() {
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

// Requests endpoints expected by frontend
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

app.get('/api/ai/prompts', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  try {
    const prompt = await mcp.getPrompt({ name: 'client-request-starters', arguments: {} })
    const text = getPromptText(prompt)
    res.json({ prompts: JSON.parse(text) })
  } catch (error) {
    console.error('Error getting AI prompts:', error)
    res.status(500).json({
      error: 'Failed to get AI prompts',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

app.get('/api/ai/commands', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  try {
    const prompt = await mcp.getPrompt({ name: 'client-request-starters', arguments: {} })
    const text = getPromptText(prompt)
    res.json({ commands: JSON.parse(text) })
  } catch (error) {
    console.error('Error getting AI commands:', error)
    res.status(500).json({
      error: 'Failed to get AI commands',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

app.post('/api/ai/commands/:commandId', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  try {
    const result = await mcp.callTool({
      name: 'run-ai-command',
      arguments: { commandId: req.params.commandId },
    })

    res.json({
      id: `ai-${Date.now()}`,
      response: getToolText(result),
    })
  } catch (error) {
    console.error('Error running AI command:', error)
    res.status(500).json({
      error: 'Failed to run AI command',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }
})

app.post('/api/ai/process-request', async (req, res) => {
  if (!mcp || !isConnected) {
    return res.status(503).json({ error: 'MCP Service unavailable' })
  }

  const { request } = req.body as {
    request: string
  }

  try {
    const description = String(request ?? '').trim() || 'Client request'
    const triageResult = await mcp.callTool({
      name: 'triage-client-request',
      arguments: { message: description },
    })
    const triageText = getToolText(triageResult) || '{}'
    const baseTriage = JSON.parse(triageText)
    const triage = await enhanceTriageWithGroq(description, baseTriage)
    const triageJson = JSON.stringify(triage)
    const action = await selectMcpAction(description)

    let createdText = ''
    let createdRequestId = ''
    let toolResultText = ''

    if (action.action === 'cancel_request' && action.requestId) {
      const toolResult = await mcp.callTool({
        name: 'cancel-client-request',
        arguments: {
          requestId: action.requestId,
          notes: action.notes,
        },
      })
      toolResultText = getToolText(toolResult)
    } else if (action.action === 'update_status' && action.requestId && action.status) {
      const toolResult = await mcp.callTool({
        name: 'update-request-status',
        arguments: {
          requestId: action.requestId,
          status: action.status,
          notes: action.notes,
        },
      })
      toolResultText = getToolText(toolResult)
    } else if (action.action === 'update_request' && action.requestId) {
      const toolResult = await mcp.callTool({
        name: 'update-client-request',
        arguments: {
          requestId: action.requestId,
          clientName: action.clientName,
          clientPhone: action.clientPhone,
          clientEmail: action.clientEmail,
          requestType: action.requestType,
          propertyType: action.propertyType,
          description: action.description,
          status: action.status,
          priority: action.priority,
          notes: action.notes,
        },
      })
      toolResultText = getToolText(toolResult)
    } else if (action.action === 'create_request' && triage.canCreateRequest) {
      const toolResult = await mcp.callTool({
        name: 'create-client-request',
        arguments: {
          clientName: triage.clientName,
          clientPhone: triage.clientPhone || 'not provided',
          clientEmail: triage.clientEmail,
          requestType: triage.requestType,
          propertyType: triage.propertyType,
          description: triage.description,
          priority: triage.priority,
        },
      })
      createdText = getToolText(toolResult)
      toolResultText = createdText
      createdRequestId = createdText.match(/ID:\s*(REQ-[0-9]+)/)?.[1] || ''
    }

    const allRequestsResult = await mcp.readResource({ uri: 'requests://all' })
    const allRequestsText = (allRequestsResult as any)?.contents?.[0]?.text ?? '[]'
    const allRequests = JSON.parse(allRequestsText)
    const activeRequests = allRequests.filter((item: any) => item.status !== 'completed' && item.status !== 'cancelled')
    const highPriority = allRequests.filter((item: any) => item.priority === 'high')

    const responseTool = await mcp.callTool({
      name: 'compose-client-request-response',
      arguments: {
        triageJson,
        action: action.action,
        createdRequestId,
        toolResultText,
        activeCount: activeRequests.length,
        highPriorityCount: highPriority.length,
      },
    })
    const mcpDraftResponse = getToolText(responseTool)
    const requestContextJson = JSON.stringify({
      createdRequestId,
      createdText,
      selectedAction: action,
      toolResultText,
      activeCount: activeRequests.length,
      highPriorityCount: highPriority.length,
      mcpDraftResponse,
    })
    const assistantPrompt = await mcp.getPrompt({
      name: 'real-estate-assistant',
      arguments: {
        userMessage: description,
        triageJson,
        requestContextJson,
      },
    })

    const response = await generateGroqAssistantResponse({
      promptText: getPromptText(assistantPrompt),
      mcpDraftResponse,
    })

    res.json({
      id: `ai-${Date.now()}`,
      response,
      triage,
      action,
      createdRequestId,
    })
  } catch (error) {
    console.error('process-request failed:', error)
    res.status(500).json({
      error: 'Failed to process request',
      message: error instanceof Error ? error.message : String(error),
    })
  }
})

async function enhanceTriageWithGroq(message: string, fallbackTriage: any) {
  if (!groq) {
    return fallbackTriage
  }

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: [
            'You extract structured real-estate agency client requests.',
            'Return only JSON. Do not invent contacts that are not present.',
            'Allowed requestType: purchase, rent, sell, valuation.',
            'Allowed propertyType: apartment, house, commercial, land.',
            'Allowed priority: low, medium, high.',
            'Priority detection: Detect Ukrainian urgency keywords:',
            '  - HIGH: терміново, потрібно швидко, як можна швидше, завтра, сьогодні, на цей тиждень, критично, невідкладно',
            '  - LOW: не поспішаю, можна пізніше, коли буде час, не критично',
            '  - MEDIUM: default if no urgency keywords found',
            'canCreateRequest must be true only when clientEmail is present and valid.',
          ].join(' '),
        },
        {
          role: 'user',
          content: JSON.stringify({
            message,
            fallbackTriage,
            requiredShape: {
              clientName: 'string',
              clientPhone: 'string',
              clientEmail: 'string',
              requestType: 'purchase | rent | sell | valuation',
              propertyType: 'apartment | house | commercial | land',
              priority: 'low | medium | high',
              description: 'string',
              canCreateRequest: 'boolean',
              missingFields: ['clientName', 'clientPhone', 'clientEmail'],
              summary: 'Ukrainian short summary',
              nextSteps: ['Ukrainian manager action'],
            },
          }),
        },
      ],
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      return fallbackTriage
    }

    return normalizeTriage(JSON.parse(content), fallbackTriage, message)
  } catch (error) {
    console.warn('Groq triage failed, using MCP heuristic:', error)
    return fallbackTriage
  }
}

type McpAction = {
  action: 'create_request' | 'update_status' | 'update_request' | 'cancel_request' | 'analyze_requests'
  requestId?: string
  status?: 'new' | 'in_progress' | 'waiting_client' | 'completed' | 'cancelled'
  notes?: string
  clientName?: string
  clientPhone?: string
  clientEmail?: string
  requestType?: 'purchase' | 'rent' | 'sell' | 'valuation'
  propertyType?: 'apartment' | 'house' | 'commercial' | 'land'
  priority?: 'low' | 'medium' | 'high'
  description?: string
}

async function selectMcpAction(message: string): Promise<McpAction> {
  const fallback = inferMcpAction(message)
  if (!groq) {
    return fallback
  }

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: [
            'Select which MCP tool should handle a real-estate CRM chat message.',
            'Return only JSON.',
            'Allowed action: create_request, update_status, update_request, cancel_request, analyze_requests.',
            'Use create_request only for a new client inquiry.',
            'Use analyze_requests for questions, summaries, recommendations, or missing-field advice.',
            'Use update_status, update_request, or cancel_request only when a request ID is present.',
            'Allowed status: new, in_progress, waiting_client, completed, cancelled.',
            'Do not invent requestId.',
          ].join(' '),
        },
        {
          role: 'user',
          content: JSON.stringify({
            message,
            fallback,
            requiredShape: {
              action: 'create_request | update_status | update_request | cancel_request | analyze_requests',
              requestId: 'REQ-...',
              status: 'new | in_progress | waiting_client | completed | cancelled',
              notes: 'string',
              clientName: 'string',
              clientPhone: 'string',
              clientEmail: 'string',
              requestType: 'purchase | rent | sell | valuation',
              propertyType: 'apartment | house | commercial | land',
              priority: 'low | medium | high',
              description: 'string',
            },
          }),
        },
      ],
    })

    return normalizeMcpAction(JSON.parse(completion.choices[0]?.message?.content || '{}'), fallback)
  } catch (error) {
    console.warn('Groq action selection failed, using MCP heuristic:', error)
    return fallback
  }
}

async function generateGroqAssistantResponse(params: {
  promptText: string
  mcpDraftResponse: string
}) {
  if (!groq) {
    return params.mcpDraftResponse
  }

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.35,
      max_tokens: 700,
      messages: [
        {
          role: 'system',
          content: params.promptText,
        },
        {
          role: 'user',
          content: params.mcpDraftResponse,
        },
      ],
    })

    return completion.choices[0]?.message?.content?.trim() || params.mcpDraftResponse
  } catch (error) {
    console.warn('Groq response failed, using MCP composed response:', error)
    return params.mcpDraftResponse
  }
}

function getToolText(result: unknown) {
  return (result as any)?.content
    ?.filter((item: any) => item?.type === 'text')
    ?.map((item: any) => item.text)
    ?.join('\n') || ''
}

function getPromptText(prompt: unknown) {
  return (prompt as any)?.messages
    ?.map((message: any) => message?.content?.type === 'text' ? message.content.text : '')
    ?.filter(Boolean)
    ?.join('\n\n') || ''
}

function normalizeTriage(candidate: any, fallback: any, originalMessage: string) {
  candidate = candidate && typeof candidate === 'object' ? candidate : {}
  const requestTypes = ['purchase', 'rent', 'sell', 'valuation']
  const propertyTypes = ['apartment', 'house', 'commercial', 'land']
  const priorities = ['low', 'medium', 'high']
  const email = typeof candidate.clientEmail === 'string' ? candidate.clientEmail : fallback.clientEmail
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')
  const inferredRequestType = inferRequestTypeFromMessage(originalMessage)
  const inferredPriority = inferPriorityFromMessage(originalMessage)

  return {
    ...fallback,
    ...candidate,
    clientName: candidate.clientName || fallback.clientName || 'Новий клієнт',
    clientPhone: candidate.clientPhone || fallback.clientPhone || '',
    clientEmail: validEmail ? email : '',
    requestType: inferredRequestType || (requestTypes.includes(candidate.requestType) ? candidate.requestType : fallback.requestType),
    propertyType: propertyTypes.includes(candidate.propertyType) ? candidate.propertyType : fallback.propertyType,
    priority: inferredPriority || (priorities.includes(candidate.priority) ? candidate.priority : fallback.priority || 'medium'),
    description: candidate.description || fallback.description || originalMessage,
    canCreateRequest: validEmail,
    missingFields: buildMissingFields({
      clientName: candidate.clientName || fallback.clientName,
      clientPhone: candidate.clientPhone || fallback.clientPhone,
      clientEmail: validEmail ? email : '',
    }),
    nextSteps: Array.isArray(candidate.nextSteps) && candidate.nextSteps.length > 0
      ? candidate.nextSteps
      : fallback.nextSteps,
  }
}

function inferRequestTypeFromMessage(text: string): string | undefined {
  const lowerText = text.toLowerCase()

  if (includesAny(lowerText, ['оренда', 'орендувати', 'орендую', 'зняти', 'найняти', 'rent'])) return 'rent'
  if (includesAny(lowerText, ['продати', 'продаж', 'sell'])) return 'sell'
  if (includesAny(lowerText, ['оцінка', 'оцінити', 'valuation', 'estimate'])) return 'valuation'
  if (includesAny(lowerText, ['купити', 'куплю', 'покупка', 'придбати', 'purchase', 'buy'])) return 'purchase'

  return undefined
}

function inferMcpAction(message: string): McpAction {
  const text = message.toLowerCase()
  const requestId = message.match(/REQ-\d+/i)?.[0]?.toUpperCase()
  const status = inferStatus(text)

  if (requestId && includesAny(text, ['скасуй', 'скасувати', 'cancel'])) {
    return { action: 'cancel_request', requestId, notes: message }
  }

  if (requestId && status) {
    return { action: 'update_status', requestId, status, notes: message }
  }

  if (requestId && includesAny(text, ['онови', 'зміни', 'update', 'edit'])) {
    return { action: 'update_request', requestId, notes: message }
  }

  if (includesAny(text, ['проаналізуй', 'аналіз', 'підкажи', 'які дані', 'summary', 'analyze', 'recommend'])) {
    return { action: 'analyze_requests' }
  }

  return { action: 'create_request' }
}

function normalizeMcpAction(candidate: any, fallback: McpAction): McpAction {
  candidate = candidate && typeof candidate === 'object' ? candidate : {}
  const actions = ['create_request', 'update_status', 'update_request', 'cancel_request', 'analyze_requests']
  const statuses = ['new', 'in_progress', 'waiting_client', 'completed', 'cancelled']
  const requestTypes = ['purchase', 'rent', 'sell', 'valuation']
  const propertyTypes = ['apartment', 'house', 'commercial', 'land']
  const priorities = ['low', 'medium', 'high']
  const requestId = typeof candidate.requestId === 'string'
    ? candidate.requestId.match(/REQ-\d+/i)?.[0]?.toUpperCase()
    : fallback.requestId
  const action = actions.includes(candidate.action) ? candidate.action : fallback.action

  if (['update_status', 'update_request', 'cancel_request'].includes(action) && !requestId) {
    return { action: 'analyze_requests' }
  }

  if (action === 'update_status' && !statuses.includes(candidate.status)) {
    return { action: 'analyze_requests' }
  }

  return {
    action,
    requestId,
    status: statuses.includes(candidate.status) ? candidate.status : fallback.status,
    notes: typeof candidate.notes === 'string' ? candidate.notes : fallback.notes,
    clientName: typeof candidate.clientName === 'string' ? candidate.clientName : undefined,
    clientPhone: typeof candidate.clientPhone === 'string' ? candidate.clientPhone : undefined,
    clientEmail: typeof candidate.clientEmail === 'string' ? candidate.clientEmail : undefined,
    requestType: requestTypes.includes(candidate.requestType) ? candidate.requestType : undefined,
    propertyType: propertyTypes.includes(candidate.propertyType) ? candidate.propertyType : undefined,
    priority: priorities.includes(candidate.priority) ? candidate.priority : undefined,
    description: typeof candidate.description === 'string' ? candidate.description : undefined,
  } as McpAction
}

function inferStatus(text: string): McpAction['status'] {
  if (includesAny(text, ['waiting_client', 'очіку', 'waiting'])) return 'waiting_client'
  if (includesAny(text, ['completed', 'заверш', 'done'])) return 'completed'
  if (includesAny(text, ['cancelled', 'скас'])) return 'cancelled'
  if (includesAny(text, ['in_progress', 'процес', 'progress'])) return 'in_progress'
  if (includesAny(text, ['new', 'новий'])) return 'new'
  return undefined
}

function inferPriorityFromMessage(text: string): string {
  const lowerText = text.toLowerCase()
  
  // HIGH priority keywords
  const highPriorityKeywords = [
    'терміново', // urgently
    'срочно', // urgent (Russian)
    'urgently', 
    'срочно',
    'як можна швидше', // as soon as possible
    'потрібно швидко', // need quickly
    'дуже поспішаю', // in a hurry
    'завтра', // tomorrow
    'сьогодні', // today
    'на цей тиждень', // this week
    'перший квартал', // first quarter
    'критично', // critical
    'невідкладно', // urgent
    'максимально швидко', // maximum speed
    'безпосередньо', // immediately
  ]
  
  if (highPriorityKeywords.some(keyword => lowerText.includes(keyword))) {
    return 'high'
  }
  
  // LOW priority keywords
  const lowPriorityKeywords = [
    'не поспішаю', // not in a hurry
    'можна пізніше', // can be later
    'коли буде час', // when you have time
    'не критично', // not critical
  ]
  
  if (lowPriorityKeywords.some(keyword => lowerText.includes(keyword))) {
    return 'low'
  }
  
  return ''
}

function includesAny(text: string, keywords: string[]) {
  return keywords.some((keyword) => text.includes(keyword))
}

function buildMissingFields(fields: { clientName?: string; clientPhone?: string; clientEmail?: string }) {
  return [
    ...(!fields.clientName || fields.clientName === 'Новий клієнт' ? ['clientName'] : []),
    ...(!fields.clientPhone ? ['clientPhone'] : []),
    ...(!fields.clientEmail ? ['clientEmail'] : []),
  ]
}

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
