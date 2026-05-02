import React from 'react'
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material'
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material'
import { Task, Priority, TaskStatus } from '../../types'

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onToggleComplete: (id: string) => void
}

const getPriorityColor = (priority: Priority) => {
  const colors: Record<Priority, 'error' | 'warning' | 'info' | 'success'> = {
    [Priority.URGENT]: 'error',
    [Priority.HIGH]: 'warning',
    [Priority.MEDIUM]: 'info',
    [Priority.LOW]: 'success',
  }
  return colors[priority]
}

const getStatusColor = (status: TaskStatus) => {
  const colors: Record<TaskStatus, 'success' | 'warning' | 'default' | 'error'> = {
    [TaskStatus.COMPLETED]: 'success',
    [TaskStatus.IN_PROGRESS]: 'warning',
    [TaskStatus.PENDING]: 'default',
    [TaskStatus.CANCELLED]: 'error',
  }
  return colors[status]
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const isCompleted = task.status === TaskStatus.COMPLETED

  return (
    <Card
      sx={{
        mb: 2,
        transition: 'all 0.3s ease',
        opacity: isCompleted ? 0.7 : 1,
        '&:hover': {
          boxShadow: 6,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Typography
            variant="h6"
            sx={{
              textDecoration: isCompleted ? 'line-through' : 'none',
              flex: 1,
              fontWeight: task.priority === Priority.URGENT ? 'bold' : 'normal',
            }}
          >
            {task.title}
          </Typography>
          <IconButton
            size="small"
            onClick={() => onToggleComplete(task.id)}
            color={isCompleted ? 'success' : 'default'}
          >
            <CheckCircleIcon />
          </IconButton>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 1.5, minHeight: '2.5em' }}
        >
          {task.description}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
          <Chip
            label={task.priority}
            size="small"
            color={getPriorityColor(task.priority)}
            variant="outlined"
          />
          <Chip
            label={task.status}
            size="small"
            color={getStatusColor(task.status)}
            variant="filled"
          />
          {task.tags && task.tags.length > 0 && (
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {task.tags.slice(0, 2).map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{ backgroundColor: '#f0f0f0' }}
                />
              ))}
              {task.tags.length > 2 && (
                <Chip label={`+${task.tags.length - 2}`} size="small" />
              )}
            </Box>
          )}
        </Box>

        {task.dueDate && (
          <Typography variant="caption" color="text.secondary">
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </Typography>
        )}
      </CardContent>

      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <Button
          size="small"
          startIcon={<EditIcon />}
          onClick={() => onEdit(task)}
        >
          Edit
        </Button>
        <IconButton
          size="small"
          onClick={handleMenuOpen}
        >
          <MoreVertIcon />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              onDelete(task.id)
              handleMenuClose()
            }}
          >
            <DeleteIcon sx={{ mr: 1 }} /> Delete
          </MenuItem>
        </Menu>
      </CardActions>
    </Card>
  )
}
