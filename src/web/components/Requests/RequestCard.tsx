import type { FC, MouseEvent } from 'react'
import { useState } from 'react'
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
import {
  ClientRequest,
  PriorityConfig,
  RequestStatus,
  RequestTypeConfig,
  PropertyTypeConfig,
  StatusConfig,
} from '../../types'

interface RequestCardProps {
  request: ClientRequest
  onEdit: (request: ClientRequest) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: RequestStatus) => void
}

export const RequestCard: FC<RequestCardProps> = ({
  request,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleMenuOpen = (event: MouseEvent<HTMLElement>) => {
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
            label={RequestTypeConfig[request.requestType].label}
            size="small"
            color="primary"
            variant="outlined"
          />
          <Chip
            label={PropertyTypeConfig[request.propertyType].label}
            size="small"
            color="info"
            variant="outlined"
          />
          <Chip
            label={StatusConfig[request.status].label}
            size="small"
            color={StatusConfig[request.status].color}
            variant="filled"
          />
          <Chip
            label={PriorityConfig[request.priority].label}
            size="small"
            color={PriorityConfig[request.priority].color}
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
