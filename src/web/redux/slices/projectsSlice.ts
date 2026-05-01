import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Project } from '../../types'

interface ProjectsState {
  items: Project[]
  currentProject: Project | null
  loading: boolean
  error: string | null
}

const initialState: ProjectsState = {
  items: [],
  currentProject: null,
  loading: false,
  error: null,
}

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.items = action.payload
      state.error = null
    },
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload
    },
    addProject: (state, action: PayloadAction<Project>) => {
      state.items.push(action.payload)
    },
    updateProject: (state, action: PayloadAction<{ id: string; updates: Partial<Project> }>) => {
      const project = state.items.find((p) => p.id === action.payload.id)
      if (project) {
        Object.assign(project, action.payload.updates)
      }
    },
    removeProject: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((p) => p.id !== action.payload)
      if (state.currentProject?.id === action.payload) {
        state.currentProject = null
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearProjects: (state) => {
      state.items = []
      state.currentProject = null
      state.error = null
    },
  },
})

export const {
  setProjects,
  setCurrentProject,
  addProject,
  updateProject,
  removeProject,
  setLoading,
  setError,
  clearProjects,
} = projectsSlice.actions

export default projectsSlice.reducer
