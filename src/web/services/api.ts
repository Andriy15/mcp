import { ClientRequest, RequestFormValues } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

class APIClient {
  constructor(private baseUrl: string = API_BASE_URL) {}

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    return response.json()
  }

  get<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  post<T>(endpoint: string, data: unknown) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }
}

class RequestsAPI {
  constructor(private client = new APIClient()) {}

  async getAll(): Promise<ClientRequest[]> {
    const response = await this.client.get<{ data: { contents?: Array<{ text?: string }> } }>('/requests')
    const text = response.data.contents?.[0]?.text
    return text ? JSON.parse(text) : []
  }

  async create(request: RequestFormValues) {
    const result = await this.callTool('create-client-request', {
      clientName: request.clientName,
      clientPhone: request.clientPhone,
      clientEmail: request.clientEmail,
      requestType: request.requestType,
      propertyType: request.propertyType,
      description: request.description,
      priority: request.priority,
    })

    if (result.startsWith('Failed')) {
      throw new Error(result)
    }
  }

  async update(id: string, request: Partial<ClientRequest>) {
    const result = await this.callTool('update-client-request', {
      requestId: id,
      ...request,
      dueDate: request.dueDate ? new Date(request.dueDate).toISOString() : undefined,
    })

    if (result.startsWith('Failed')) {
      throw new Error(result)
    }
  }

  async cancel(id: string) {
    const result = await this.callTool('cancel-client-request', { requestId: id })

    if (result.startsWith('Failed')) {
      throw new Error(result)
    }
  }

  async delete(id: string) {
    const result = await this.callTool('delete-client-request', { requestId: id })

    if (result.startsWith('Failed')) {
      throw new Error(result)
    }
  }

  private async callTool(toolName: string, args: Record<string, unknown>) {
    const response = await this.client.post<{ result: { content?: Array<{ text?: string }> } }>(
      `/tools/${toolName}`,
      args,
    )

    return response.result.content?.[0]?.text || ''
  }
}

export const requestsAPI = new RequestsAPI()
