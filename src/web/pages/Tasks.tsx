import React from 'react'
import {
  Box,
  Button,
  Grid,
  Typography,
  TextField,
  MenuItem,
  Paper,
  Stack,
} from '@mui/material'
import {
  Add as AddIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material'
import { useAppDispatch, useTasksList } from '../redux'
import { addTask, updateTask, removeTask } from '../redux/slices/tasksSlice'
import { TaskForm } from '../components/Tasks/TaskForm'
import { TaskCard } from '../components/Tasks/TaskCard'
import { Task, TaskStatus, Priority } from '../types'

export const TasksPage: React.FC = () => {
  const [openForm, setOpenForm] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<Task | null>(null)
  const [filterStatus, setFilterStatus] = React.useState<TaskStatus | 'all'>('all')
  const [filterPriority, setFilterPriority] = React.useState<Priority | 'all'>('all')
  const [searchTerm, setSearchTerm] = React.useState('')

  const tasks = useTasksList()
  const dispatch = useAppDispatch()

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesStatus && matchesPriority && matchesSearch
  })

  const handleAddTask = () => {
    setEditingTask(null)
    setOpenForm(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setOpenForm(true)
  }

  const handleFormClose = () => {
    setOpenForm(false)
    setEditingTask(null)
  }

  const handleFormSubmit = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTask) {
      dispatch(updateTask({
        id: editingTask.id,
        updates: { ...taskData, updatedAt: new Date() }
      }))
    } else {
      const newTask: Task = {
        ...taskData,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      dispatch(addTask(newTask))
    }
    handleFormClose()
  }

  const handleToggleComplete = (id: string) => {
    const task = tasks.find((t) => t.id === id)
    if (task) {
      const newStatus =
        task.status === TaskStatus.COMPLETED
          ? TaskStatus.PENDING
          : TaskStatus.COMPLETED
      dispatch(updateTask({
        id,
        updates: { status: newStatus, updatedAt: new Date() }
      }))
    }
  }

  return (
    <Box sx={{ pb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5 }}>
            Tasks 📋
          </Typography>
          <Typography color="text.secondary">
            Manage your real estate agency tasks and projects
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddTask}
          sx={{ minWidth: '150px' }}
        >
          New Task
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ alignItems: 'flex-end' }}
        >
          <TextField
            fullWidth
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            variant="outlined"
            size="small"
            sx={{ minWidth: '250px' }}
          />

          <TextField
            select
            label="Status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as TaskStatus | 'all')}
            variant="outlined"
            size="small"
            sx={{ minWidth: '150px' }}
          >
            <MenuItem value="all">All Status</MenuItem>
            {Object.values(TaskStatus).map((status: any) => (
              <MenuItem key={status} value={status}>
                {status.replace(/_/g, ' ').charAt(0).toUpperCase() + status.slice(1)}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Priority"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as Priority | 'all')}
            variant="outlined"
            size="small"
            sx={{ minWidth: '150px' }}
          >
            <MenuItem value="all">All Priorities</MenuItem>
            {Object.values(Priority).map((priority: any) => (
              <MenuItem key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </MenuItem>
            ))}
          </TextField>

          <Button
            variant="outlined"
            startIcon={<FilterIcon />}
            onClick={() => {
              setFilterStatus('all')
              setFilterPriority('all')
              setSearchTerm('')
            }}
          >
            Reset Filters
          </Button>
        </Stack>
      </Paper>

      {/* Tasks Grid */}
      <Grid container spacing={2}>
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <Grid item xs={12} md={6} key={task.id}>
              <TaskCard
                task={task}
                onEdit={handleEditTask}
                onDelete={(id) => dispatch(removeTask(id))}
                onToggleComplete={handleToggleComplete}
              />
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                No tasks found. {filteredTasks.length === 0 && tasks.length > 0 ? 'Try adjusting your filters.' : 'Create your first task!'}
              </Typography>
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={handleAddTask}
              >
                Create Task
              </Button>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Task Form Modal */}
      <TaskForm
        open={openForm}
        task={editingTask}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
      />
    </Box>
  )
}
