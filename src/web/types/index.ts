export interface ClientRequest {
  id: string
  clientId: string
  clientName: string
  clientPhone: string
  clientEmail: string
  requestType: RequestType
  propertyType: PropertyType
  description: string
  status: RequestStatus
  priority: Priority
  createdAt: Date | string
  updatedAt: Date | string
  dueDate?: Date | string
  notes?: string
}

export type RequestFormValues = Omit<ClientRequest, 'id' | 'clientId' | 'createdAt' | 'updatedAt'>

export interface AIMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  relatedRequestId?: string
}

export enum RequestStatus {
  NEW = 'new',
  IN_PROGRESS = 'in_progress',
  WAITING_CLIENT = 'waiting_client',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum RequestType {
  PURCHASE = 'purchase',
  RENT = 'rent',
  SELL = 'sell',
  VALUATION = 'valuation',
}

export enum PropertyType {
  APARTMENT = 'apartment',
  HOUSE = 'house',
  COMMERCIAL = 'commercial',
  LAND = 'land',
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

type ChipColor = 'default' | 'primary' | 'success' | 'warning' | 'info' | 'error'

export const StatusConfig: Record<RequestStatus, { label: string; color: ChipColor }> = {
  [RequestStatus.NEW]: { label: 'Новий', color: 'default' },
  [RequestStatus.IN_PROGRESS]: { label: 'В процесі', color: 'warning' },
  [RequestStatus.WAITING_CLIENT]: { label: 'Очікування клієнта', color: 'info' },
  [RequestStatus.COMPLETED]: { label: 'Завершений', color: 'success' },
  [RequestStatus.CANCELLED]: { label: 'Скасований', color: 'error' },
}

export const RequestTypeConfig: Record<RequestType, { label: string; iconLabel: string }> = {
  [RequestType.PURCHASE]: { label: 'Покупка', iconLabel: 'Покупка' },
  [RequestType.RENT]: { label: 'Оренда', iconLabel: 'Оренда' },
  [RequestType.SELL]: { label: 'Продаж', iconLabel: 'Продаж' },
  [RequestType.VALUATION]: { label: 'Оцінка', iconLabel: 'Оцінка' },
}

export const PropertyTypeConfig: Record<PropertyType, { label: string }> = {
  [PropertyType.APARTMENT]: { label: 'Квартира' },
  [PropertyType.HOUSE]: { label: 'Дім' },
  [PropertyType.COMMERCIAL]: { label: 'Комерція' },
  [PropertyType.LAND]: { label: 'Земля' },
}

export const PriorityConfig: Record<Priority, { label: string; color: ChipColor }> = {
  [Priority.LOW]: { label: 'Низький', color: 'success' },
  [Priority.MEDIUM]: { label: 'Середній', color: 'warning' },
  [Priority.HIGH]: { label: 'Високий', color: 'error' },
}

export enum Fields {
  clientID = 'clientId',
  clientName = 'clientName',
  clientPhone = 'clientPhone',
  clientEmail = 'clientEmail',
  requestType = 'requestType',
  propertyType = 'propertyType',
  description = 'description',
  status = 'status',
  priority = 'priority',
}

export const FORM_LABELS = {
  [Fields.clientID]: 'ID клієнта',
  [Fields.clientName]: 'Ім\'я клієнта',
  [Fields.clientPhone]: 'Телефон клієнта',
  [Fields.clientEmail]: 'Email клієнта',
  [Fields.requestType]: 'Тип запиту',
  [Fields.propertyType]: 'Тип нерухомості',
  [Fields.description]: 'Опис запиту',
  [Fields.status]: 'Статус',
  [Fields.priority]: 'Пріоритет',
}

export const ErrorMessages = {
	required: 'Це поле обов\'язкове',
	min: ({ min }: { min: number }) => `Мінімальна кількість ${min}`,
}
