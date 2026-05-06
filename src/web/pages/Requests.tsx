import React from 'react'
import {
  Box,
  Button,
  Typography,
  TextField,
  MenuItem,
  Paper,
  Stack,
  Grid,
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { useAppDispatch, useRequestsList } from '../redux'
import { updateRequest, removeRequest, setRequests } from '../redux/slices/requestsSlice'
import { requestsAPI } from '../services/api'
import { RequestForm } from '../components/Requests/RequestForm'
import { RequestCard } from '../components/Requests/RequestCard'
import { ClientRequest, RequestStatus, Priority, RequestType } from '../types'

export const RequestsPage: React.FC = () => {
  const [openForm, setOpenForm] = React.useState(false)
  const [editingRequest, setEditingRequest] = React.useState<ClientRequest | null>(null)
  const [filterStatus, setFilterStatus] = React.useState<RequestStatus | 'all'>('all')
  const [filterPriority, setFilterPriority] = React.useState<Priority | 'all'>('all')
  const [filterType, setFilterType] = React.useState<RequestType | 'all'>('all')
  const [searchTerm, setSearchTerm] = React.useState('')

  const requests = useRequestsList()
  const dispatch = useAppDispatch()

  React.useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const data = await requestsAPI.getAllRequests()
        if (!cancelled) dispatch(setRequests(data))
      } catch (e) {
        console.error('Failed to load requests:', e)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [dispatch])


  const filteredRequests = requests.filter((request) => {
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus
    const matchesPriority = filterPriority === 'all' || request.priority === filterPriority
    const matchesType = filterType === 'all' || request.requestType === filterType
    const matchesSearch =
      request.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.clientPhone.includes(searchTerm) ||
      request.clientEmail.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesStatus && matchesPriority && matchesType && matchesSearch
  })

  const handleAddRequest = () => {
    setEditingRequest(null)
    setOpenForm(true)
  }

  const handleEditRequest = (request: ClientRequest) => {
    setEditingRequest(request)
    setOpenForm(true)
  }

  const handleFormClose = () => {
    setOpenForm(false)
    setEditingRequest(null)
  }

  const handleFormSubmit = async (
    requestData: Omit<ClientRequest, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    try {
      if (editingRequest) {
        // Для цього фіксу оновлення залишаємо локальним
        dispatch(
          updateRequest({
            id: editingRequest.id,
            updates: { ...requestData, updatedAt: new Date() },
          })
        )
      } else {
        await requestsAPI.createRequest({
          ...requestData,
        } as any)

        const data = await requestsAPI.getAllRequests()
        dispatch(setRequests(data))
      }
    } catch (e) {
      console.error('Failed to submit request:', e)
    } finally {
      handleFormClose()
    }
  }


  const handleStatusChange = (id: string, newStatus: RequestStatus) => {
    dispatch(updateRequest({
      id,
      updates: { status: newStatus, updatedAt: new Date() }
    }))
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <div>
          <Typography variant="h4" component="h1" sx={{ mb: 1 }}>
            📋 Запити клієнтів
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Управління запитами від клієнтів агенції нерухомості
          </Typography>
        </div>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddRequest}
          size="large"
        >
          Новий запит
        </Button>
      </Box>

      {/* Stats */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={6} sm={3}>
          <Paper sx={{ p: 2, textAlign: 'center', backgroundColor: '#e3f2fd' }}>
            <Typography variant="h6">{requests.length}</Typography>
            <Typography variant="caption">Всього запитів</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Paper sx={{ p: 2, textAlign: 'center', backgroundColor: '#fff3e0' }}>
            <Typography variant="h6">{requests.filter((r) => r.status === RequestStatus.NEW).length}</Typography>
            <Typography variant="caption">Нових</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Paper sx={{ p: 2, textAlign: 'center', backgroundColor: '#fce4ec' }}>
            <Typography variant="h6">{requests.filter((r) => r.status === RequestStatus.IN_PROGRESS).length}</Typography>
            <Typography variant="caption">В процесі</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Paper sx={{ p: 2, textAlign: 'center', backgroundColor: '#e8f5e9' }}>
            <Typography variant="h6">{requests.filter((r) => r.status === RequestStatus.COMPLETED).length}</Typography>
            <Typography variant="caption">Завершених</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            placeholder="Пошук по ім'ю, телефону, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            variant="outlined"
            size="small"
            sx={{ flex: 1 }}
          />
          <TextField
            select
            label="Статус"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as RequestStatus | 'all')}
            size="small"
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="all">Всі статуси</MenuItem>
            <MenuItem value={RequestStatus.NEW}>Новий</MenuItem>
            <MenuItem value={RequestStatus.IN_PROGRESS}>В процесі</MenuItem>
            <MenuItem value={RequestStatus.WAITING_CLIENT}>Очікування</MenuItem>
            <MenuItem value={RequestStatus.COMPLETED}>Завершений</MenuItem>
            <MenuItem value={RequestStatus.CANCELLED}>Скасований</MenuItem>
          </TextField>
          <TextField
            select
            label="Тип запиту"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as RequestType | 'all')}
            size="small"
            sx={{ minWidth: 130 }}
          >
            <MenuItem value="all">Всі типи</MenuItem>
            <MenuItem value={RequestType.PURCHASE}>Покупка</MenuItem>
            <MenuItem value={RequestType.RENT}>Оренда</MenuItem>
            <MenuItem value={RequestType.SELL}>Продаж</MenuItem>
            <MenuItem value={RequestType.VALUATION}>Оцінка</MenuItem>
          </TextField>
          <TextField
            select
            label="Пріоритет"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as Priority | 'all')}
            size="small"
            sx={{ minWidth: 130 }}
          >
            <MenuItem value="all">Всі пріоритети</MenuItem>
            <MenuItem value={Priority.LOW}>Низький</MenuItem>
            <MenuItem value={Priority.MEDIUM}>Середній</MenuItem>
            <MenuItem value={Priority.HIGH}>Високий</MenuItem>
          </TextField>
        </Stack>
      </Paper>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            {searchTerm || filterStatus !== 'all' || filterPriority !== 'all' || filterType !== 'all'
              ? 'Запитів не знайдено за вашими фільтрами'
              : 'Немає запитів. Натисніть "Новий запит" для створення першого запиту'}
          </Typography>
        </Paper>
      ) : (
        <Box>
          {filteredRequests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              onEdit={handleEditRequest}
              onDelete={(id) => dispatch(removeRequest(id))}
              onStatusChange={handleStatusChange}
            />
          ))}
        </Box>
      )}

      <RequestForm
        open={openForm}
        request={editingRequest}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
      />
    </Box>
  )
}
