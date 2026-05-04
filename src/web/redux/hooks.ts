import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux'
import type { RootState, AppDispatch } from './store'

export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

// Requests hooks (Client Requests)
export const useRequestsSelector = () => useAppSelector((state) => state.requests)
export const useRequestsList = () => useAppSelector((state) => state.requests.items)
export const useRequestsLoading = () => useAppSelector((state) => state.requests.loading)
export const useRequestsError = () => useAppSelector((state) => state.requests.error)

// AI hooks
export const useAISelector = () => useAppSelector((state) => state.ai)
export const useAIMessages = () => useAppSelector((state) => state.ai.messages)
export const useAILoading = () => useAppSelector((state) => state.ai.isLoading)
export const useAIError = () => useAppSelector((state) => state.ai.error)
export const useAIConnected = () => useAppSelector((state) => state.ai.isConnected)
export const useLastToolUsed = () => useAppSelector((state) => state.ai.lastToolUsed)
