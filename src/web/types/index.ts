// Real Estate Agency - Client Request Management Types

// Client запит про нерухомість
export interface ClientRequest {
  id: string
  clientId: string
  clientName: string
  clientPhone: string
  clientEmail: string
  requestType: RequestType // 'purchase', 'rent', 'sell', 'valuation'
  propertyType: PropertyType // 'apartment', 'house', 'commercial', 'land'
  description: string
  status: RequestStatus
  priority: Priority
  createdAt: Date
  updatedAt: Date
  dueDate?: Date
  notes?: string
}

// Property майно в портфелі агенції
export interface Property {
  id: string
  address: string
  city: string
  price: number
  type: PropertyType
  bedrooms?: number
  area?: number
  description?: string
  availability: 'available' | 'sold' | 'rented'
  images?: string[]
}

// Client клієнт агенції
export interface Client {
  id: string
  name: string
  phone: string
  email: string
  requestHistory: string[] // IDs of ClientRequest
  preferences?: {
    propertyType?: PropertyType[]
    priceRange?: [number, number]
    city?: string
  }
}

// AI повідомлення в чаті асистента
export interface AIMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  relatedRequestId?: string // ID ClientRequest якщо актуально
}

export enum RequestStatus {
  NEW = 'new',
  IN_PROGRESS = 'in_progress',
  WAITING_CLIENT = 'waiting_client',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum RequestType {
  PURCHASE = 'purchase',
  RENT = 'rent',
  SELL = 'sell',
  VALUATION = 'valuation'
}

export enum PropertyType {
  APARTMENT = 'apartment',
  HOUSE = 'house',
  COMMERCIAL = 'commercial',
  LAND = 'land'
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export interface APIResponse<T> {
  data: T
  success: boolean
}

