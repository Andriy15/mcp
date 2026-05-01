export { default as tasksReducer, setTasks, addTask, updateTask, removeTask } from './tasksSlice'

export { default as todosReducer, setTodos, addTodo, updateTodo, removeTodo, toggleTodoComplete } from './todosSlice'

export { default as projectsReducer, setProjects, setCurrentProject, addProject, updateProject, removeProject } from './projectsSlice'

export { default as uiReducer, setLoading, setError, setSuccessMessage, clearUI } from './uiSlice'

export {
  default as aiReducer,
  addMessage,
  clearMessages,
  removeMessage,
  clearError,
  processClientRequest,
  generateTodoWithAI,
  checkMCPConnection,
} from './aiAssistantSlice'
