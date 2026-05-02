// Real Estate Agency - Minimal Types

// Task для управління запитами агенції
export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  dueDate?: Date
  createdAt: Date
  updatedAt: Date
}

// Client клієнт
export interface Client {
  id: string
  name: string
  phone: string
  email: string
}

// Property майно
export interface Property {
  id: string
  address: string
  price: number
  type: string
  description?: string
}

// AI повідомлення
export interface AIMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
}

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export interface APIResponse<T> {
  data: T
  success: boolean
}

