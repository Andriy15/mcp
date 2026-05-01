import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { AIMessage } from '../../types'
import { mcpService } from '../../services/mcpService'

interface AIAssistantState {
  messages: AIMessage[]
  isLoading: boolean
  error: string | null
  isConnected: boolean
  lastToolUsed?: string
}

const initialState: AIAssistantState = {
  messages: [],
  isLoading: false,
  error: null,
  isConnected: false,
  lastToolUsed: undefined,
}

/**
 * Async thunk for processing client requests with AI
 */
export const processClientRequest = createAsyncThunk(
  'aiAssistant/processRequest',
  async (
    {
      request,
      context,
    }: {
      request: string
      context?: { taskId?: string; clientId?: string; propertyId?: string }
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await mcpService.processClientRequest(request, context)
      return response
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to process request')
    }
  }
)

/**
 * Async thunk for generating todo with AI
 */
export const generateTodoWithAI = createAsyncThunk(
  'aiAssistant/generateTodo',
  async (taskDescription: string, { rejectWithValue }) => {
    try {
      const suggestion = await mcpService.generateTodoWithAI(taskDescription)
      return suggestion
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to generate todo')
    }
  }
)

/**
 * Async thunk for checking MCP service connection
 */
export const checkMCPConnection = createAsyncThunk(
  'aiAssistant/checkConnection',
  async (_, { rejectWithValue }) => {
    try {
      const isHealthy = await mcpService.healthCheck()
      return isHealthy
    } catch (error) {
      return rejectWithValue('MCP Service unavailable')
    }
  }
)

const aiAssistantSlice = createSlice({
  name: 'aiAssistant',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<{ role: 'user' | 'assistant'; content: string }>) => {
      const message: AIMessage = {
        id: `msg-${Date.now()}-${Math.random()}`,
        role: action.payload.role,
        content: action.payload.content,
        timestamp: new Date(),
      }
      state.messages.push(message)
    },
    clearMessages: (state) => {
      state.messages = []
      state.error = null
      state.lastToolUsed = undefined
    },
    removeMessage: (state, action: PayloadAction<string>) => {
      state.messages = state.messages.filter((msg) => msg.id !== action.payload)
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Process client request
    builder
      .addCase(processClientRequest.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(processClientRequest.fulfilled, (state, action) => {
        state.isLoading = false
        state.messages.push(action.payload)
        state.lastToolUsed = action.payload.toolUsed
      })
      .addCase(processClientRequest.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Generate todo with AI
    builder
      .addCase(generateTodoWithAI.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(generateTodoWithAI.fulfilled, (state, action) => {
        state.isLoading = false
        // Add AI suggestion as a message
        state.messages.push({
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: action.payload,
          timestamp: new Date(),
          toolUsed: 'generate-todo',
        })
      })
      .addCase(generateTodoWithAI.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Check MCP connection
    builder
      .addCase(checkMCPConnection.fulfilled, (state, action) => {
        state.isConnected = action.payload
      })
      .addCase(checkMCPConnection.rejected, (state) => {
        state.isConnected = false
      })
  },
})

export const {
  addMessage,
  clearMessages,
  removeMessage,
  setError,
  clearError,
} = aiAssistantSlice.actions

export default aiAssistantSlice.reducer
