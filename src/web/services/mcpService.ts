import { AIMessage } from '../types'

const BRIDGE_URL = import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:3001'

export interface AICommand {
  id: string
  label: string
  description: string
}

interface BridgeHealthResponse {
  status?: string
}

interface BridgeMessageResponse {
  id?: string
  response?: string
  createdRequestId?: string
}

const getJson = async <T>(path: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(`${BRIDGE_URL}${path}`, options)

  if (!response.ok) {
    throw new Error(`MCP bridge error: ${response.status}`)
  }

  return response.json()
}

const toAssistantMessage = (data: BridgeMessageResponse): AIMessage => ({
  id: data.id || `ai-${Date.now()}`,
  content: data.response || 'MCP returned an empty response.',
  role: 'assistant',
  timestamp: new Date(),
  relatedRequestId: data.createdRequestId || undefined,
})

export const isMcpConnected = async () => {
  try {
    const data = await getJson<BridgeHealthResponse>('/api/health')
    return data.status === 'connected'
  } catch {
    return false
  }
}

export const getAiCommands = async (): Promise<AICommand[]> => {
  try {
    const data = await getJson<{ commands?: unknown }>('/api/ai/commands')
    return Array.isArray(data.commands) ? (data.commands as AICommand[]) : []
  } catch {
    return []
  }
}

export const runAiCommand = async (commandId: string): Promise<AIMessage> => {
  const data = await getJson<BridgeMessageResponse>(`/api/ai/commands/${commandId}`, {
    method: 'POST',
  })

  return toAssistantMessage(data)
}

export const createRequestFromClientMessage = async (message: string): Promise<AIMessage> => {
  const data = await getJson<BridgeMessageResponse>('/api/ai/process-request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request: message }),
  })

  return toAssistantMessage(data)
}
