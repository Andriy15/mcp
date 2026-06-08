import { AIMessage } from '../types'

const BRIDGE_URL = import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:3001'

export interface AICommand {
  id: string
  label: string
  description: string
}

class MCPService {
  async healthCheck() {
    try {
      const response = await fetch(`${BRIDGE_URL}/api/health`)
      return response.ok
    } catch {
      return false
    }
  }

  async getCommands(): Promise<AICommand[]> {
    const response = await fetch(`${BRIDGE_URL}/api/ai/commands`)

    if (!response.ok) {
      return []
    }

    const data = await response.json()
    return Array.isArray(data.commands) ? data.commands : []
  }

  async runCommand(commandId: string): Promise<AIMessage> {
    const response = await fetch(`${BRIDGE_URL}/api/ai/commands/${commandId}`, {
      method: 'POST',
    })

    if (!response.ok) {
      throw new Error('MCP command is unavailable')
    }

    const data = await response.json()
    return {
      id: data.id || `ai-${Date.now()}`,
      content: data.response,
      role: 'assistant',
      timestamp: new Date(),
    }
  }

  async createRequestFromClientMessage(message: string): Promise<AIMessage> {
    const response = await fetch(`${BRIDGE_URL}/api/ai/process-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request: message }),
    })

    if (!response.ok) {
      throw new Error('MCP create request flow is unavailable')
    }

    const data = await response.json()
    return {
      id: data.id || `ai-${Date.now()}`,
      content: data.response,
      role: 'assistant',
      timestamp: new Date(),
      relatedRequestId: data.createdRequestId,
    }
  }
}

export const mcpService = new MCPService()
