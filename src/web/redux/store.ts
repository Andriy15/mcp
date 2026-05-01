import { configureStore } from '@reduxjs/toolkit'
import {
  tasksReducer,
  todosReducer,
  projectsReducer,
  uiReducer,
  aiReducer,
} from './slices'

export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
    todos: todosReducer,
    projects: projectsReducer,
    ui: uiReducer,
    ai: aiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'ai/addMessage',
          'ai/processClientRequest/fulfilled',
          'ai/generateTodo/fulfilled',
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
