import { Task, Todo, Project, APIResponse } from '../types'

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

// Tasks API
export class TasksAPI {
  private client: APIClient

  constructor(client?: APIClient) {
    this.client = client || new APIClient()
  }

  async getAllTasks(): Promise<Task[]> {
    return this.client.get<Task[]>('/tasks')
  }

  async getTask(id: string): Promise<Task> {
    return this.client.get<Task>(`/tasks/${id}`)
  }

  async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    return this.client.post<Task>('/tasks', task)
  }

  async updateTask(id: string, task: Partial<Task>): Promise<Task> {
    return this.client.put<Task>(`/tasks/${id}`, task)
  }

  async deleteTask(id: string): Promise<void> {
    await this.client.delete(`/tasks/${id}`)
  }

  async getTasksByProject(projectId: string): Promise<Task[]> {
    return this.client.get<Task[]>(`/tasks?projectId=${projectId}`)
  }
}

// Todos API
export class TodosAPI {
  private client: APIClient

  constructor(client?: APIClient) {
    this.client = client || new APIClient()
  }

  async getAllTodos(): Promise<Todo[]> {
    return this.client.get<Todo[]>('/todos')
  }

  async getTodo(id: number): Promise<Todo> {
    return this.client.get<Todo>(`/todos/${id}`)
  }

  async createTodo(todo: Omit<Todo, 'id'>): Promise<Todo> {
    return this.client.post<Todo>('/todos', todo)
  }

  async updateTodo(id: number, todo: Partial<Todo>): Promise<Todo> {
    return this.client.put<Todo>(`/todos/${id}`, todo)
  }

  async deleteTodo(id: number): Promise<void> {
    await this.client.delete(`/todos/${id}`)
  }
}

// Projects API
export class ProjectsAPI {
  private client: APIClient

  constructor(client?: APIClient) {
    this.client = client || new APIClient()
  }

  async getAllProjects(): Promise<Project[]> {
    return this.client.get<Project[]>('/projects')
  }

  async getProject(id: string): Promise<Project> {
    return this.client.get<Project>(`/projects/${id}`)
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    return this.client.post<Project>('/projects', project)
  }

  async updateProject(id: string, project: Partial<Project>): Promise<Project> {
    return this.client.put<Project>(`/projects/${id}`, project)
  }

  async deleteProject(id: string): Promise<void> {
    await this.client.delete(`/projects/${id}`)
  }
}

// AI Assistant API
export interface AIRequestPayload {
  message: string
  taskContext?: Partial<Task>
  projectContext?: Partial<Project>
}

export interface AIResponse {
  message: string
  toolUsed?: string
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

  async generateTaskSuggestion(context: Partial<Task>): Promise<{ suggestion: string }> {
    return this.client.post('/ai/suggest-task', { context })
  }

  async analyzeProject(projectId: string): Promise<{ analysis: string }> {
    return this.client.get(`/ai/analyze-project/${projectId}`)
  }
}

// Export singleton instances
export const apiClient = new APIClient()
export const tasksAPI = new TasksAPI(apiClient)
export const todosAPI = new TodosAPI(apiClient)
export const projectsAPI = new ProjectsAPI(apiClient)
export const aiAssistantAPI = new AIAssistantAPI(apiClient)
