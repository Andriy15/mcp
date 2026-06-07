import type { FC } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material'
import { useFormik } from 'formik'
import {
  ClientRequest,
  Fields,
  Priority,
  PriorityConfig,
  PropertyType,
  PropertyTypeConfig,
  RequestFormValues,
  RequestStatus,
  RequestType,
  RequestTypeConfig,
  StatusConfig,
} from '../../types'
import { validationSchema } from '../../scheme'
import { getError } from '../../utils/getError'

interface RequestFormProps {
  open: boolean
  request?: ClientRequest | null
  onClose: () => void
  onSubmit: (request: RequestFormValues) => Promise<void> | void
}

const defaultValues: RequestFormValues = {
  clientName: '',
  clientPhone: '',
  clientEmail: '',
  requestType: RequestType.PURCHASE,
  propertyType: PropertyType.APARTMENT,
  description: '',
  status: RequestStatus.NEW,
  priority: Priority.MEDIUM,
  dueDate: '',
  notes: '',
}

const getInitialValues = (request?: ClientRequest | null): RequestFormValues => {
  if (!request) {
    return { ...defaultValues }
  }

  return {
    clientName: request.clientName,
    clientPhone: request.clientPhone,
    clientEmail: request.clientEmail,
    requestType: request.requestType,
    propertyType: request.propertyType,
    description: request.description,
    status: request.status,
    priority: request.priority,
    dueDate: request.dueDate ? new Date(request.dueDate).toISOString().split('T')[0] : '',
    notes: request.notes || '',
  }
}

export const RequestForm: FC<RequestFormProps> = ({ open, request, onClose, onSubmit }) => {
  const formik = useFormik<RequestFormValues>({
    initialValues: getInitialValues(request),
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setStatus, setSubmitting }) => {
      setStatus(null)

      try {
        await onSubmit({
          ...values,
          dueDate: values.dueDate || undefined,
          notes: values.notes || undefined,
        })
      } catch (error) {
        setStatus(error instanceof Error ? error.message : 'Не вдалося зберегти запит.')
      } finally {
        setSubmitting(false)
      }
    },
  })

  const showError = (field: Fields) => Boolean(formik.touched[field] && getError(field, formik.errors))
  const fieldError = (field: Fields) => (formik.touched[field] ? getError(field, formik.errors) : '')

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{request ? 'Редагувати запит' : 'Новий запит клієнта'}</DialogTitle>
      <form onSubmit={formik.handleSubmit}>
        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2}>
            {formik.status && <Alert severity="error">{formik.status}</Alert>}

            <TextField
              fullWidth
              required
              name={Fields.clientName}
              label="Ім'я клієнта"
              value={formik.values.clientName}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              placeholder="Введіть ім'я клієнта"
              error={showError(Fields.clientName)}
              helperText={fieldError(Fields.clientName)}
            />

            <TextField
              fullWidth
              required
              name={Fields.clientPhone}
              label="Телефон"
              value={formik.values.clientPhone}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              placeholder="+38..."
              error={showError(Fields.clientPhone)}
              helperText={fieldError(Fields.clientPhone)}
            />

            <TextField
              fullWidth
              required
              name={Fields.clientEmail}
              label="Email"
              value={formik.values.clientEmail}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              placeholder="email@example.com"
              error={showError(Fields.clientEmail)}
              helperText={fieldError(Fields.clientEmail)}
            />

            <FormControl fullWidth error={showError(Fields.requestType)}>
              <InputLabel>Тип запиту</InputLabel>
              <Select
                name={Fields.requestType}
                value={formik.values.requestType}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                label="Тип запиту"
              >
                {Object.values(RequestType).map((type) => (
                  <MenuItem key={type} value={type}>
                    {RequestTypeConfig[type].label}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{fieldError(Fields.requestType)}</FormHelperText>
            </FormControl>

            <FormControl fullWidth error={showError(Fields.propertyType)}>
              <InputLabel>Тип нерухомості</InputLabel>
              <Select
                name={Fields.propertyType}
                value={formik.values.propertyType}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                label="Тип нерухомості"
              >
                {Object.values(PropertyType).map((type) => (
                  <MenuItem key={type} value={type}>
                    {PropertyTypeConfig[type].label}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{fieldError(Fields.propertyType)}</FormHelperText>
            </FormControl>

            <TextField
              fullWidth
              required
              multiline
              rows={4}
              name={Fields.description}
              label="Опис запиту"
              value={formik.values.description}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              placeholder="Деталі запиту клієнта"
              error={showError(Fields.description)}
              helperText={fieldError(Fields.description)}
            />

            <FormControl fullWidth error={showError(Fields.priority)}>
              <InputLabel>Пріоритет</InputLabel>
              <Select
                name={Fields.priority}
                value={formik.values.priority}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                label="Пріоритет"
              >
                {Object.values(Priority).map((priority) => (
                  <MenuItem key={priority} value={priority}>
                    {PriorityConfig[priority].label}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{fieldError(Fields.priority)}</FormHelperText>
            </FormControl>

            <FormControl fullWidth error={showError(Fields.status)}>
              <InputLabel>Статус</InputLabel>
              <Select
                name={Fields.status}
                value={formik.values.status}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                label="Статус"
              >
                {Object.values(RequestStatus).map((status) => (
                  <MenuItem key={status} value={status}>
                    {StatusConfig[status].label}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{fieldError(Fields.status)}</FormHelperText>
            </FormControl>

            <TextField
              fullWidth
              name="dueDate"
              label="Дата завершення"
              type="date"
              value={formik.values.dueDate || ''}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              fullWidth
              multiline
              rows={2}
              name="notes"
              label="Примітки"
              value={formik.values.notes || ''}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              placeholder="Додаткові примітки"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Скасувати</Button>
          <Button type="submit" variant="contained" color="primary" disabled={formik.isSubmitting}>
            {request ? 'Оновити' : 'Створити'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
