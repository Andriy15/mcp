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
  Stack,
} from '@mui/material'
import { ClientRequest, Priority, RequestStatus, RequestType, PropertyType } from '../../types'

interface RequestFormProps {
  open: boolean
  request?: ClientRequest | null
  onClose: () => void
  onSubmit: (request: Omit<ClientRequest, 'id' | 'createdAt' | 'updatedAt'>) => void
}

export const RequestForm: React.FC<RequestFormProps> = ({
  open,
  request,
  onClose,
  onSubmit,
}) => {
  const [formData, setFormData] = React.useState<Omit<ClientRequest, 'id' | 'createdAt' | 'updatedAt'>>({
    clientId: '',
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    requestType: RequestType.PURCHASE,
    propertyType: PropertyType.APARTMENT,
    description: '',
    status: RequestStatus.NEW,
    priority: Priority.MEDIUM,
  })

  React.useEffect(() => {
    if (request) {
      const { id, createdAt, updatedAt, ...rest } = request
      setFormData(rest)
    } else {
      setFormData({
        clientId: '',
        clientName: '',
        clientPhone: '',
        clientEmail: '',
        requestType: RequestType.PURCHASE,
        propertyType: PropertyType.APARTMENT,
        description: '',
        status: RequestStatus.NEW,
        priority: Priority.MEDIUM,
      })
    }
  }, [request, open])

  const handleChange = (field: keyof Omit<ClientRequest, 'id' | 'createdAt' | 'updatedAt'>) => (
    event: any,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleSubmit = () => {
    if (formData.clientName.trim() && formData.description.trim()) {
      onSubmit(formData)
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{request ? 'Редагувати запит' : 'Новий запит клієнта'}</DialogTitle>
      <DialogContent sx={{ pt: 3 }}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            label="Ім'я клієнта"
            value={formData.clientName}
            onChange={handleChange('clientName')}
            placeholder="Введіть ім'я клієнта"
            variant="outlined"
          />

          <TextField
            fullWidth
            label="Телефон"
            value={formData.clientPhone}
            onChange={handleChange('clientPhone')}
            placeholder="+38..."
            variant="outlined"
          />

          <TextField
            fullWidth
            label="Email"
            value={formData.clientEmail}
            onChange={handleChange('clientEmail')}
            placeholder="email@example.com"
            variant="outlined"
          />

          <FormControl fullWidth>
            <InputLabel>Тип запиту</InputLabel>
            <Select
              value={formData.requestType}
              onChange={(e) => handleChange('requestType')(e)}
              label="Тип запиту"
            >
              <MenuItem value={RequestType.PURCHASE}>Покупка</MenuItem>
              <MenuItem value={RequestType.RENT}>Оренда</MenuItem>
              <MenuItem value={RequestType.SELL}>Продаж</MenuItem>
              <MenuItem value={RequestType.VALUATION}>Оцінка</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Тип нерухомості</InputLabel>
            <Select
              value={formData.propertyType}
              onChange={(e) => handleChange('propertyType')(e)}
              label="Тип нерухомості"
            >
              <MenuItem value={PropertyType.APARTMENT}>Квартира</MenuItem>
              <MenuItem value={PropertyType.HOUSE}>Дом</MenuItem>
              <MenuItem value={PropertyType.COMMERCIAL}>Комерція</MenuItem>
              <MenuItem value={PropertyType.LAND}>Земля</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Опис запиту"
            value={formData.description}
            onChange={handleChange('description')}
            placeholder="Деталі запиту клієнта"
            multiline
            rows={4}
            variant="outlined"
          />

          <FormControl fullWidth>
            <InputLabel>Пріоритет</InputLabel>
            <Select
              value={formData.priority}
              onChange={(e) => handleChange('priority')(e)}
              label="Пріоритет"
            >
              <MenuItem value={Priority.LOW}>Низький</MenuItem>
              <MenuItem value={Priority.MEDIUM}>Середній</MenuItem>
              <MenuItem value={Priority.HIGH}>Високий</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Статус</InputLabel>
            <Select
              value={formData.status}
              onChange={(e) => handleChange('status')(e)}
              label="Статус"
            >
              <MenuItem value={RequestStatus.NEW}>Новий</MenuItem>
              <MenuItem value={RequestStatus.IN_PROGRESS}>В процесі</MenuItem>
              <MenuItem value={RequestStatus.WAITING_CLIENT}>Очікування клієнта</MenuItem>
              <MenuItem value={RequestStatus.COMPLETED}>Завершений</MenuItem>
              <MenuItem value={RequestStatus.CANCELLED}>Скасований</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Дата завершення"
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

          <TextField
            fullWidth
            label="Примітки"
            value={formData.notes || ''}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                notes: e.target.value,
              }))
            }
            placeholder="Додаткові примітки"
            multiline
            rows={2}
            variant="outlined"
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Скасувати</Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">
          {request ? 'Оновити' : 'Створити'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
