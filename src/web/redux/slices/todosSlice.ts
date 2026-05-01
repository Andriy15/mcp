import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Todo } from '../../types'

interface TodosState {
  items: Todo[]
  loading: boolean
  error: string | null
}

const initialState: TodosState = {
  items: [],
  loading: false,
  error: null,
}

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    setTodos: (state, action: PayloadAction<Todo[]>) => {
      state.items = action.payload
      state.error = null
    },
    addTodo: (state, action: PayloadAction<Todo>) => {
      state.items.push(action.payload)
    },
    updateTodo: (state, action: PayloadAction<{ id: number; updates: Partial<Todo> }>) => {
      const todo = state.items.find((t) => t.id === action.payload.id)
      if (todo) {
        Object.assign(todo, action.payload.updates)
      }
    },
    removeTodo: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((t) => t.id !== action.payload)
    },
    toggleTodoComplete: (state, action: PayloadAction<number>) => {
      const todo = state.items.find((t) => t.id === action.payload)
      if (todo) {
        todo.completed = !todo.completed
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearTodos: (state) => {
      state.items = []
      state.error = null
    },
  },
})

export const {
  setTodos,
  addTodo,
  updateTodo,
  removeTodo,
  toggleTodoComplete,
  setLoading,
  setError,
  clearTodos,
} = todosSlice.actions

export default todosSlice.reducer
