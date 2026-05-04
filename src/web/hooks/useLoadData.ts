import { useEffect } from 'react'
import { useAppDispatch } from '../redux'
import { setRequests } from '../redux/slices/requestsSlice'
import { requestsAPI } from '../services/api'

export const useLoadData = () => {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const loadData = async () => {
      try {
        const requestsData = await requestsAPI.getAllRequests()
        dispatch(setRequests(requestsData))
      } catch (error) {
        console.error('Failed to load requests:', error)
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
