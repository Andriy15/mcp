import { ClientRequest, Property, Client, APIResponse } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export class APIClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }

    return response.json()
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  async post<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async put<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}

// Client Requests API (обробка запитів клієнтів агенції)
export class RequestsAPI {
  private client: APIClient

  constructor(client?: APIClient) {
    this.client = client || new APIClient()
  }

  async getAllRequests(): Promise<ClientRequest[]> {
    // Try API first, then fall back to static file
    try {
      return await this.client.get<ClientRequest[]>('/requests')
    } catch (error) {
      console.log('API not available, loading from static file')
      const response = await fetch('/requests.json')
      if (!response.ok) throw error
      return response.json()
    }
  }

  async getRequest(id: string): Promise<ClientRequest> {
    try {
      return await this.client.get<ClientRequest>(`/requests/${id}`)
    } catch (error) {
      const allRequests = await this.getAllRequests()
      const request = allRequests.find(r => r.id === id)
      if (!request) throw new Error(`Request ${id} not found`)
      return request
    }
  }

  async createRequest(request: Omit<ClientRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<ClientRequest> {
    return this.client.post<ClientRequest>('/requests', request)
  }

  async updateRequest(id: string, request: Partial<ClientRequest>): Promise<ClientRequest> {
    return this.client.put<ClientRequest>(`/requests/${id}`, request)
  }

  async deleteRequest(id: string): Promise<void> {
    await this.client.delete(`/requests/${id}`)
  }
}

// Properties API (портфель нерухомості агенції)
export class PropertiesAPI {
  private client: APIClient

  constructor(client?: APIClient) {
    this.client = client || new APIClient()
  }

  async getAllProperties(): Promise<Property[]> {
    return this.client.get<Property[]>('/properties')
  }

  async getProperty(id: string): Promise<Property> {
    return this.client.get<Property>(`/properties/${id}`)
  }

  async searchProperties(filters: { city?: string; priceMin?: number; priceMax?: number; type?: string }): Promise<Property[]> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.append(key, String(value))
    })
    return this.client.get<Property[]>(`/properties/search?${params.toString()}`)
  }
}

// Clients API (клієнти агенції)
export class ClientsAPI {
  private client: APIClient

  constructor(client?: APIClient) {
    this.client = client || new APIClient()
  }

  async getAllClients(): Promise<Client[]> {
    return this.client.get<Client[]>('/clients')
  }

  async getClient(id: string): Promise<Client> {
    return this.client.get<Client>(`/clients/${id}`)
  }

  async createClient(client: Omit<Client, 'id' | 'requestHistory'>): Promise<Client> {
    return this.client.post<Client>('/clients', client)
  }

  async updateClient(id: string, client: Partial<Client>): Promise<Client> {
    return this.client.put<Client>(`/clients/${id}`, client)
  }
}

// AI Assistant API
export interface AIRequestPayload {
  message: string
  requestContext?: Partial<ClientRequest>
  clientContext?: Partial<Client>
}

export interface AIResponse {
  message: string
  suggestion?: string
  data?: unknown
}

export class AIAssistantAPI {
  private client: APIClient

  constructor(client?: APIClient) {
    this.client = client || new APIClient()
  }

  async askAssistant(payload: AIRequestPayload): Promise<AIResponse> {
    return this.client.post<AIResponse>('/ai/ask', payload)
  }

  async generateRequestSuggestion(context: Partial<ClientRequest>): Promise<{ suggestion: string }> {
    return this.client.post('/ai/suggest-request', { context })
  }

  async matchPropertiesToRequest(requestId: string): Promise<{ matchedProperties: Property[] }> {
    return this.client.post(`/ai/match-properties/${requestId}`, {})
  }
}

// Export singleton instances
export const apiClient = new APIClient()
export const requestsAPI = new RequestsAPI(apiClient)
export const propertiesAPI = new PropertiesAPI(apiClient)
export const clientsAPI = new ClientsAPI(apiClient)
export const aiAssistantAPI = new AIAssistantAPI(apiClient)

// Alias for backward compatibility
export const tasksAPI = requestsAPI
