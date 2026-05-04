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
import { ClientRequest, Priority, RequestStatus, RequestType, PropertyType } from '../../types'

interface RequestCardProps {
  request: ClientRequest
  onEdit: (request: ClientRequest) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: RequestStatus) => void
}

const getPriorityColor = (priority: Priority) => {
  const colors: Record<Priority, 'error' | 'warning' | 'info' | 'success'> = {
    [Priority.HIGH]: 'error',
    [Priority.MEDIUM]: 'warning',
    [Priority.LOW]: 'success',
  }
  return colors[priority]
}

const getStatusColor = (status: RequestStatus) => {
  const colors: Record<RequestStatus, 'success' | 'warning' | 'default' | 'error'> = {
    [RequestStatus.COMPLETED]: 'success',
    [RequestStatus.IN_PROGRESS]: 'warning',
    [RequestStatus.NEW]: 'default',
    [RequestStatus.WAITING_CLIENT]: 'warning',
    [RequestStatus.CANCELLED]: 'error',
  }
  return colors[status]
}

const getRequestTypeLabel = (type: RequestType) => {
  const labels: Record<RequestType, string> = {
    [RequestType.PURCHASE]: '🏠 Покупка',
    [RequestType.RENT]: '📅 Оренда',
    [RequestType.SELL]: '💰 Продаж',
    [RequestType.VALUATION]: '📊 Оцінка',
  }
  return labels[type]
}

const getPropertyTypeLabel = (type: PropertyType) => {
  const labels: Record<PropertyType, string> = {
    [PropertyType.APARTMENT]: 'Квартира',
    [PropertyType.HOUSE]: 'Дом',
    [PropertyType.COMMERCIAL]: 'Комерція',
    [PropertyType.LAND]: 'Земля',
  }
  return labels[type]
}

export const RequestCard: React.FC<RequestCardProps> = ({
  request,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleStatusChange = (newStatus: RequestStatus) => {
    onStatusChange(request.id, newStatus)
    handleMenuClose()
  }

  return (
    <Card
      sx={{
        mb: 2,
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: 4,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" component="div" sx={{ mb: 0.5 }}>
              {request.clientName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {request.clientPhone} • {request.clientEmail}
            </Typography>
          </Box>
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
            <MenuItem onClick={() => onEdit(request)}>Редагувати</MenuItem>
            <MenuItem onClick={() => onDelete(request.id)}>Видалити</MenuItem>
          </Menu>
        </Box>

        <Typography variant="body2" sx={{ my: 1.5 }}>
          {request.description}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
          <Chip
            label={getRequestTypeLabel(request.requestType)}
            size="small"
            color="primary"
            variant="outlined"
          />
          <Chip
            label={getPropertyTypeLabel(request.propertyType)}
            size="small"
            color={getPriorityColor(request.priority)}
            variant="outlined"
          />
          <Chip
            label={request.status}
            size="small"
            color={getStatusColor(request.status)}
            variant="filled"
          />
          <Chip
            label={request.priority}
            size="small"
            color={getPriorityColor(request.priority)}
            variant="outlined"
          />
        </Box>

        {request.dueDate && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            До: {new Date(request.dueDate).toLocaleDateString('uk-UA')}
          </Typography>
        )}

        {request.notes && (
          <Box sx={{ mt: 1.5, p: 1, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Примітки: {request.notes}
            </Typography>
          </Box>
        )}
      </CardContent>

      <CardActions>
        <Button
          size="small"
          startIcon={<CheckCircleIcon />}
          onClick={() => handleStatusChange(RequestStatus.COMPLETED)}
          disabled={request.status === RequestStatus.COMPLETED}
        >
          Завершити
        </Button>
        <Button size="small" startIcon={<EditIcon />} onClick={() => onEdit(request)}>
          Редагувати
        </Button>
        <Button size="small" startIcon={<DeleteIcon />} color="error" onClick={() => onDelete(request.id)}>
          Видалити
        </Button>
      </CardActions>
    </Card>
  )
}
