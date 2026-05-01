import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux'
import type { RootState, AppDispatch } from './store'

export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

// Tasks hooks
export const useTasksSelector = () => useAppSelector((state) => state.tasks)
export const useTasksList = () => useAppSelector((state) => state.tasks.items)
export const useTasksLoading = () => useAppSelector((state) => state.tasks.loading)
export const useTasksError = () => useAppSelector((state) => state.tasks.error)

// Todos hooks
export const useTodosSelector = () => useAppSelector((state) => state.todos)
export const useTodosList = () => useAppSelector((state) => state.todos.items)
export const useTodosLoading = () => useAppSelector((state) => state.todos.loading)
export const useTodosError = () => useAppSelector((state) => state.todos.error)

// Projects hooks
export const useProjectsSelector = () => useAppSelector((state) => state.projects)
export const useProjectsList = () => useAppSelector((state) => state.projects.items)
export const useCurrentProject = () => useAppSelector((state) => state.projects.currentProject)
export const useProjectsLoading = () => useAppSelector((state) => state.projects.loading)
export const useProjectsError = () => useAppSelector((state) => state.projects.error)

// UI hooks
export const useUISelector = () => useAppSelector((state) => state.ui)
export const useUILoading = () => useAppSelector((state) => state.ui.isLoading)
export const useUIError = () => useAppSelector((state) => state.ui.error)
export const useSuccessMessage = () => useAppSelector((state) => state.ui.successMessage)

// AI hooks
export const useAISelector = () => useAppSelector((state) => state.ai)
export const useAIMessages = () => useAppSelector((state) => state.ai.messages)
export const useAILoading = () => useAppSelector((state) => state.ai.isLoading)
export const useAIError = () => useAppSelector((state) => state.ai.error)
export const useAIConnected = () => useAppSelector((state) => state.ai.isConnected)
export const useLastToolUsed = () => useAppSelector((state) => state.ai.lastToolUsed)
