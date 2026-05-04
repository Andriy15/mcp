import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { ClientRequest, RequestStatus, Priority } from '../../types'

interface RequestsState {
  items: ClientRequest[]
  loading: boolean
  error: string | null
}

const initialState: RequestsState = {
  items: [],
  loading: false,
  error: null,
}

const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    setRequests: (state, action: PayloadAction<ClientRequest[]>) => {
      state.items = action.payload
      state.error = null
    },
    addRequest: (state, action: PayloadAction<ClientRequest>) => {
      state.items.push(action.payload)
    },
    updateRequest: (state, action: PayloadAction<{ id: string; updates: Partial<ClientRequest> }>) => {
      const request = state.items.find((r) => r.id === action.payload.id)
      if (request) {
        Object.assign(request, action.payload.updates)
      }
    },
    removeRequest: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((r) => r.id !== action.payload)
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearRequests: (state) => {
      state.items = []
      state.error = null
    },
  },
})

export const {
  setRequests,
  addRequest,
  updateRequest,
  removeRequest,
  setLoading,
  setError,
  clearRequests,
} = requestsSlice.actions

export default requestsSlice.reducer
