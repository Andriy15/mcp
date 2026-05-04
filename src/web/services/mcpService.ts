/**
 * MCP Service - API handler for communicating with MCP Server
 * Integrates with Groq AI for intelligent client request processing
 */

import { AIMessage, ClientRequest } from '../types'

interface MCPServiceOptions {
  baseURL?: string
  timeout?: number
}

class MCPService {
  private baseURL: string
  private timeout: number

  constructor(options: MCPServiceOptions = {}) {
    // For development, the MCP server is accessed via a Node.js backend
    // In production, this would connect to an HTTP adapter of the MCP server
    this.baseURL = options.baseURL || 'http://localhost:3001'
    this.timeout = options.timeout || 30000
  }

  /**
   * Execute an MCP tool
   */
  async executeTool(toolName: string, args: Record<string, any>): Promise<any> {
    try {
      const response = await fetch(`${this.baseURL}/api/tools/${toolName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(args),
      })

      if (!response.ok) {
        throw new Error(`MCP Tool Error: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error(`Error executing tool ${toolName}:`, error)
      throw error
    }
  }

  /**
   * Get MCP resource
   */
  async getResource(resourceUri: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseURL}/api/resources`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uri: resourceUri }),
      })

      if (!response.ok) {
        throw new Error(`MCP Resource Error: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error(`Error getting resource ${resourceUri}:`, error)
      throw error
    }
  }

  /**
   * Process a client request with AI assistant
   */
  async processClientRequest(request: string, context?: {
    requestId?: string
    clientId?: string
    propertyId?: string
  }): Promise<AIMessage> {
    try {
      const response = await fetch(`${this.baseURL}/api/ai/process-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ request, context }),
      })

      if (!response.ok) {
        throw new Error(`Failed to process request with AI`)
      }

      const data = await response.json()
      return {
        id: data.id || `ai-${Date.now()}`,
        content: data.response,
        role: 'assistant',
        timestamp: new Date(),
        relatedRequestId: context?.requestId,
      }
    } catch (error) {
      console.error('Error processing request with AI:', error)
      throw error
    }
  }

  /**
   * Create a client request from AI suggestion
   */
  async createRequestFromAISuggestion(suggestion: string): Promise<Partial<ClientRequest>> {
    try {
      const response = await fetch(`${this.baseURL}/api/ai/suggest-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ suggestion }),
      })

      if (!response.ok) {
        throw new Error(`Failed to create request from AI suggestion`)
      }

      const data = await response.json()
      return {
        clientName: data.clientName || 'New Client',
        clientPhone: data.clientPhone || '',
        clientEmail: data.clientEmail || '',
        description: data.description || suggestion,
        requestType: data.requestType || 'purchase',
        propertyType: data.propertyType || 'apartment',
        priority: data.priority || 'MEDIUM',
      }
    } catch (error) {
      console.error('Error creating request from AI suggestion:', error)
      throw error
    }
  }

  /**
   * Health check for MCP Service
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/api/health`, {
        method: 'GET',
      })
      return response.ok
    } catch (error) {
      console.error('MCP Service health check failed:', error)
      return false
    }
  }
}

// Export singleton instance
export const mcpService = new MCPService()

// Export for dependency injection
export default MCPService