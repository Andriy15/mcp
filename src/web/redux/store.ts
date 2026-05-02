import { configureStore } from '@reduxjs/toolkit'
import {
  tasksReducer,
  aiReducer,
} from './slices'

export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
    ai: aiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'ai/addMessage',
          'ai/processClientRequest/fulfilled',
        ],
        ignoredPaths: [
          'ai.messages',
          'ai.messages.*.timestamp',
        ],
      },
    }),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
