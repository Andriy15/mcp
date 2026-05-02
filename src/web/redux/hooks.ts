import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux'
import type { RootState, AppDispatch } from './store'

export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

// Tasks hooks
export const useTasksSelector = () => useAppSelector((state) => state.tasks)
export const useTasksList = () => useAppSelector((state) => state.tasks.items)
export const useTasksLoading = () => useAppSelector((state) => state.tasks.loading)
export const useTasksError = () => useAppSelector((state) => state.tasks.error)

// AI hooks
export const useAISelector = () => useAppSelector((state) => state.ai)
export const useAIMessages = () => useAppSelector((state) => state.ai.messages)
export const useAILoading = () => useAppSelector((state) => state.ai.isLoading)
export const useAIError = () => useAppSelector((state) => state.ai.error)
export const useAIConnected = () => useAppSelector((state) => state.ai.isConnected)
export const useLastToolUsed = () => useAppSelector((state) => state.ai.lastToolUsed)
