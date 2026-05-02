import { useEffect } from 'react'
import { useAppDispatch } from '../redux'
import { setTasks } from '../redux/slices/tasksSlice'
import { setTodos } from '../redux/slices/todosSlice'
import { setProjects } from '../redux/slices/projectsSlice'
import { setLoading, setError } from '../redux/slices/uiSlice'
import { tasksAPI, todosAPI, projectsAPI } from '../services/api'

export const useLoadData = () => {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const loadData = async () => {
      dispatch(setLoading(true))
      try {
        // Load todos from local JSON
        const todosData = await todosAPI.getAllTodos()
        dispatch(setTodos(todosData))

        // TODO: Load tasks and projects from API when backend is ready
        // const tasksData = await tasksAPI.getAllTasks()
        // const projectsData = await projectsAPI.getAllProjects()
        // dispatch(setTasks(tasksData))
        // dispatch(setProjects(projectsData))
      } catch (error) {
        dispatch(setError(error instanceof Error ? error.message : 'Failed to load data'))
      } finally {
        dispatch(setLoading(false))
      }
    }

    loadData()
  }, [dispatch])
}

export const useFetchTasks = () => {
  const dispatch = useAppDispatch()

  const fetchTasks = async () => {
    dispatch(setLoading(true))
    try {
      // TODO: Replace with actual API call when backend is ready
      // const tasksData = await tasksAPI.getAllTasks()
      // dispatch(setTasks(tasksData))
    } catch (error) {
      dispatch(setError(error instanceof Error ? error.message : 'Failed to fetch tasks'))
    } finally {
      dispatch(setLoading(false))
    }
  }

  return { fetchTasks }
}

export const useFetchProjects = () => {
  const dispatch = useAppDispatch()

  const fetchProjects = async () => {
    dispatch(setLoading(true))
    try {
      // TODO: Replace with actual API call when backend is ready
      // const projectsData = await projectsAPI.getAllProjects()
      // dispatch(setProjects(projectsData))
    } catch (error) {
      dispatch(setError(error instanceof Error ? error.message : 'Failed to fetch projects'))
    } finally {
      dispatch(setLoading(false))
    }
  }

  return { fetchProjects }
}
