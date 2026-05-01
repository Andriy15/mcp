import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Task, TaskStatus, Priority } from '../../types'

interface TasksState {
  items: Task[]
  loading: boolean
  error: string | null
}

const initialState: TasksState = {
  items: [],
  loading: false,
  error: null,
}

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.items = action.payload
      state.error = null
    },
    addTask: (state, action: PayloadAction<Task>) => {
      state.items.push(action.payload)
    },
    updateTask: (state, action: PayloadAction<{ id: string; updates: Partial<Task> }>) => {
      const task = state.items.find((t) => t.id === action.payload.id)
      if (task) {
        Object.assign(task, action.payload.updates)
      }
    },
    removeTask: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((t) => t.id !== action.payload)
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearTasks: (state) => {
      state.items = []
      state.error = null
    },
  },
})

export const {
  setTasks,
  addTask,
  updateTask,
  removeTask,
  setLoading,
  setError,
  clearTasks,
} = tasksSlice.actions

export default tasksSlice.reducer
