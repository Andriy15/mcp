import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface AIState {
  messages: AIMessage[]
}

const initialState: AIState = {
  messages: [],
}

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<Omit<AIMessage, 'id' | 'timestamp'>>) => {
      state.messages.push({
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date(),
      })
    },
    clearMessages: (state) => {
      state.messages = []
    },
    removeMessage: (state, action: PayloadAction<string>) => {
      state.messages = state.messages.filter((m) => m.id !== action.payload)
    },
  },
})

export const { addMessage, clearMessages, removeMessage } = aiSlice.actions

export default aiSlice.reducer
