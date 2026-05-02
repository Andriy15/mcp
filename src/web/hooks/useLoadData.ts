import { useEffect } from 'react'
import { useAppDispatch } from '../redux'
import { setTasks } from '../redux/slices/tasksSlice'
import { tasksAPI } from '../services/api'

export const useLoadData = () => {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const loadData = async () => {
      try {
        const tasksData = await tasksAPI.getAllTasks()
        dispatch(setTasks(tasksData))
      } catch (error) {
        console.error('Failed to load tasks:', error)
      }
    }

    loadData()
  }, [dispatch])
}

export const useFetchTasks = () => {
  const dispatch = useAppDispatch()

  const fetchTasks = async () => {
    try {
      const tasksData = await tasksAPI.getAllTasks()
      dispatch(setTasks(tasksData))
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    }
  }

  return { fetchTasks }
}
