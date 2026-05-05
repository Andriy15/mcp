import { useEffect } from 'react'
import { useAppDispatch } from '../redux'
import { setRequests } from '../redux/slices/requestsSlice'
import { requestsAPI } from '../services/api'
import { ClientRequest, RequestStatus, RequestType, PropertyType, Priority } from '../types'

// Sample data for fallback when API is unavailable
const SAMPLE_REQUESTS: ClientRequest[] = [
  {
    id: "REQ-1",
    clientId: "CLIENT-1",
    clientName: "Іван Петренко",
    clientPhone: "+380961234567",
    clientEmail: "ivan@example.com",
    requestType: RequestType.PURCHASE,
    propertyType: PropertyType.APARTMENT,
    description: "Шукаю 2-кімнатну квартиру на лівобережжі Київа, не далі від метро",
    status: RequestStatus.IN_PROGRESS,
    priority: Priority.HIGH,
    createdAt: new Date("2026-05-01T10:00:00.000Z"),
    updatedAt: new Date("2026-05-03T14:30:00.000Z"),
    dueDate: new Date("2026-06-01T00:00:00.000Z"),
    notes: "Клієнт готовий до осмотру на вихідних"
  },
  {
    id: "REQ-2",
    clientId: "CLIENT-2",
    clientName: "Марія Сидоренко",
    clientPhone: "+380972345678",
    clientEmail: "maria@example.com",
    requestType: RequestType.RENT,
    propertyType: PropertyType.HOUSE,
    description: "Потрібен дім за містом для сімї з дітьми на літо",
    status: RequestStatus.NEW,
    priority: Priority.MEDIUM,
    createdAt: new Date("2026-05-04T09:15:00.000Z"),
    updatedAt: new Date("2026-05-04T09:15:00.000Z"),
    notes: ""
  },
  {
    id: "REQ-3",
    clientId: "CLIENT-3",
    clientName: "Oleksii Kovalenko",
    clientPhone: "+380983456789",
    clientEmail: "oleksii@example.com",
    requestType: RequestType.SELL,
    propertyType: PropertyType.APARTMENT,
    description: "Хочу продати квартиру в центрі міста, швидко",
    status: RequestStatus.WAITING_CLIENT,
    priority: Priority.HIGH,
    createdAt: new Date("2026-04-28T15:45:00.000Z"),
    updatedAt: new Date("2026-05-02T11:00:00.000Z"),
    dueDate: new Date("2026-05-15T00:00:00.000Z"),
    notes: "Очікуємо документи від клієнта"
  },
  {
    id: "REQ-4",
    clientId: "CLIENT-4",
    clientName: "Anna Bondarenko",
    clientPhone: "+380994567890",
    clientEmail: "anna@example.com",
    requestType: RequestType.VALUATION,
    propertyType: PropertyType.COMMERCIAL,
    description: "Потрібна оцінка комерційної нерухомості для кредиту",
    status: RequestStatus.COMPLETED,
    priority: Priority.MEDIUM,
    createdAt: new Date("2026-04-20T08:30:00.000Z"),
    updatedAt: new Date("2026-05-03T16:00:00.000Z"),
    notes: "Оцінка передана клієнту"
  }
]

export const useLoadData = () => {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const loadData = async () => {
      try {
        const requestsData = await requestsAPI.getAllRequests()
        dispatch(setRequests(requestsData))
      } catch (error) {
        console.warn('API not available, loading sample data:', error)
        // Use sample data as fallback
        dispatch(setRequests(SAMPLE_REQUESTS))
      }
    }

    loadData()
  }, [dispatch])
}

export const useFetchRequests = () => {
  const dispatch = useAppDispatch()

  const fetchRequests = async () => {
    try {
      const requestsData = await requestsAPI.getAllRequests()
      dispatch(setRequests(requestsData))
    } catch (error) {
      console.error('Failed to fetch requests:', error)
    }
  }

  return { fetchRequests }
}
