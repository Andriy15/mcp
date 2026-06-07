import type { FC } from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Typography,
  TextField,
  MenuItem,
  Paper,
  Stack,
  Grid,
  Alert,
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { requestsAPI } from '../services/api'
import { RequestForm } from '../components/Requests/RequestForm'
import { RequestCard } from '../components/Requests/RequestCard'
import {
  ClientRequest,
  Priority,
  PriorityConfig,
  RequestFormValues,
  RequestStatus,
  RequestType,
  RequestTypeConfig,
  StatusConfig,
} from '../types'


export const RequestsPage: FC = () => {
  const [openForm, setOpenForm] = useState(false)
  const [editingRequest, setEditingRequest] = useState<ClientRequest | null>(null)
  const [filterStatus, setFilterStatus] = useState<RequestStatus | 'all'>('all')
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [filterType, setFilterType] = useState<RequestType | 'all'>('all')
  const [searchTerm, setSearchTerm] = useState('')

  const [requests, setRequests] = useState<ClientRequest[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const data = await requestsAPI.getAll()
      setRequests(data)
      setError(null)
    } catch (e) {
      console.error('Failed to load requests:', e)
      setError(e instanceof Error ? e.message : 'Failed to load requests')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const filteredRequests = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase()

    return requests.filter((request) => {
      const matchesStatus = filterStatus === 'all' || request.status === filterStatus
      const matchesPriority = filterPriority === 'all' || request.priority === filterPriority
      const matchesType = filterType === 'all' || request.requestType === filterType
      const matchesSearch =
        request.clientName.toLowerCase().includes(normalizedSearch) ||
        request.description.toLowerCase().includes(normalizedSearch) ||
        request.clientPhone.includes(searchTerm) ||
        request.clientEmail.toLowerCase().includes(normalizedSearch)

      return matchesStatus && matchesPriority && matchesType && matchesSearch
    })
  }, [filterPriority, filterStatus, filterType, requests, searchTerm])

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

  const handleFormSubmit = async (requestData: RequestFormValues) => {
    try {
      if (editingRequest) {
        await requestsAPI.update(editingRequest.id, requestData)
      } else {
        await requestsAPI.create({
          ...requestData,
        })
        setFilterStatus('all')
        setFilterPriority('all')
        setFilterType('all')
        setSearchTerm('')
      }

      await reload()
      handleFormClose()
    } catch (e) {
      console.error('Failed to submit request:', e)
      const message = e instanceof Error ? e.message : 'Failed to submit request'
      setError(message)
      throw new Error(message)
    }
  }
  const handleStatusChange = async (id: string, newStatus: RequestStatus) => {
    try {
      await requestsAPI.update(id, { status: newStatus })
      await reload()
    } catch (e) {
      console.error('Failed to update request status:', e)
    }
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

      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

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
            {Object.values(RequestStatus).map((status) => (
              <MenuItem key={status} value={status}>
                {StatusConfig[status].label}
              </MenuItem>
            ))}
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
            {Object.values(RequestType).map((type) => (
              <MenuItem key={type} value={type}>
                {RequestTypeConfig[type].label}
              </MenuItem>
            ))}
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
            {Object.values(Priority).map((priority) => (
              <MenuItem key={priority} value={priority}>
                {PriorityConfig[priority].label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </Paper>

      {/* Requests List */}
      {loading ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">Завантаження запитів...</Typography>
        </Paper>
      ) : filteredRequests.length === 0 ? (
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
              onDelete={async (id) => {
                try {
                  await requestsAPI.delete(id)
                  await reload()
                } catch (e) {
                  console.error('Failed to delete request:', e)
                  setError(e instanceof Error ? e.message : 'Failed to delete request')
                }
              }}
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
