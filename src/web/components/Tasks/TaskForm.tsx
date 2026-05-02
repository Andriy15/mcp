import React from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Chip,
  Stack,
} from '@mui/material'
import { Task, Priority, TaskStatus } from '../../types'

interface TaskFormProps {
  open: boolean
  task?: Task | null
  onClose: () => void
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
}

export const TaskForm: React.FC<TaskFormProps> = ({
  open,
  task,
  onClose,
  onSubmit,
}) => {
  const [formData, setFormData] = React.useState<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>({
    title: '',
    description: '',
    status: TaskStatus.PENDING,
    priority: Priority.MEDIUM,
    tags: [],
  })

  React.useEffect(() => {
    if (task) {
      const { id, createdAt, updatedAt, ...rest } = task
      setFormData(rest)
    } else {
      setFormData({
        title: '',
        description: '',
        status: TaskStatus.PENDING,
        priority: Priority.MEDIUM,
        tags: [],
      })
    }
  }, [task, open])

  const handleChange = (field: keyof Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => (
    event: any,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleAddTag = (tag: string) => {
    if (tag && !formData.tags?.includes(tag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tag],
      }))
    }
  }

  const handleRemoveTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags?.filter((t) => t !== tag) || [],
    }))
  }

  const handleSubmit = () => {
    if (formData.title.trim()) {
      onSubmit(formData)
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{task ? 'Edit Task' : 'Create New Task'}</DialogTitle>
      <DialogContent sx={{ pt: 3 }}>
        <Stack spacing={3}>
          <TextField
            fullWidth
            label="Title"
            value={formData.title}
            onChange={handleChange('title')}
            placeholder="Enter task title"
            variant="outlined"
          />

          <TextField
            fullWidth
            label="Description"
            value={formData.description}
            onChange={handleChange('description')}
            placeholder="Enter task description"
            multiline
            rows={4}
            variant="outlined"
          />

          <FormControl fullWidth>
            <InputLabel>Priority</InputLabel>
            <Select
              value={formData.priority}
              onChange={(e) => handleChange('priority')(e)}
              label="Priority"
            >
              {Object.values(Priority).map((priority) => (
                <MenuItem key={priority} value={priority}>
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={formData.status}
              onChange={(e) => handleChange('status')(e)}
              label="Status"
            >
              {Object.values(TaskStatus).map((status) => (
                <MenuItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.replace(/_/g, ' ').slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Due Date"
            type="date"
            value={formData.dueDate ? new Date(formData.dueDate).toISOString().split('T')[0] : ''}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                dueDate: e.target.value ? new Date(e.target.value) : undefined,
              }))
            }
            InputLabelProps={{ shrink: true }}
          />

          <Box>
            <TextField
              fullWidth
              label="Add Tag"
              placeholder="Type and press Enter"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  const input = e.target as HTMLInputElement
                  handleAddTag(input.value)
                  input.value = ''
                }
              }}
              size="small"
            />
            <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
              {formData.tags?.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => handleRemoveTag(tag)}
                  color="primary"
                  variant="outlined"
                />
              ))}
            </Box>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">
          {task ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
