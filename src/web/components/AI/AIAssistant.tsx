import type { FC } from 'react'
import { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
  Chip,
} from '@mui/material'
import {
  CheckCircle as ConnectedIcon,
  Error as DisconnectedIcon,
  Send as SendIcon,
} from '@mui/icons-material'
import { AIMessage } from '../../types'
import {
  AICommand,
  createRequestFromClientMessage,
  getAiCommands,
  isMcpConnected,
  runAiCommand,
} from '../../services/mcpService'

export const AIAssistant: FC = () => {
  const [commands, setCommands] = useState<AICommand[]>([])
  const [messages, setMessages] = useState<AIMessage[]>([])
  const [activeCommandId, setActiveCommandId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    description: '',
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false

    const loadCommands = async () => {
      const connected = await isMcpConnected()
      if (cancelled) return

      setIsConnected(connected)
      if (connected) {
        setCommands(await getAiCommands())
      }
    }

    loadCommands()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const runCommand = async (command: AICommand) => {
    setError(null)
    setActiveCommandId(command.id)
    setMessages((prev) => [
      ...prev,
      {
        id: `command-${command.id}-${Date.now()}`,
        role: 'user',
        content: command.label,
        timestamp: new Date(),
      },
    ])

    try {
      const response = await runAiCommand(command.id)
      setMessages((prev) => [...prev, response])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося виконати команду')
    } finally {
      setActiveCommandId(null)
    }
  }

  const createClientFromMessage = async () => {
    const clientName = formData.clientName.trim()
    const clientPhone = formData.clientPhone.trim()
    const clientEmail = formData.clientEmail.trim()
    const description = formData.description.trim()

    if (!clientName || !clientPhone || !clientEmail || !description) {
      setCreateError('Заповніть всі поля')
      return
    }

    setIsCreating(true)
    setCreateError(null)

    try {
      const message = [
        `Клієнт: ${clientName}`,
        `Телефон: ${clientPhone}`,
        `Email: ${clientEmail}`,
        description,
      ].join(', ')

      const response = await createRequestFromClientMessage(message)

      setMessages((prev) => [
        ...prev,
        {
          id: `create-command-${Date.now()}`,
          role: 'user',
          content: `Створити запит: ${clientName}`,
          timestamp: new Date(),
        },
        response,
      ])

      setFormData({ clientName: '', clientPhone: '', clientEmail: '', description: '' })
      setShowCreateDialog(false)
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Не вдалося створити клієнта')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
      {/* Status & Connection */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2" color="text.secondary">
          Статус системи
        </Typography>
        <Chip
          icon={isConnected ? <ConnectedIcon /> : <DisconnectedIcon />}
          label={isConnected ? 'Підключено' : 'Не підключено'}
          color={isConnected ? 'success' : 'error'}
          size="small"
        />
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Commands */}
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: 'text.secondary' }}>
          Команди
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 2,
          }}
        >
          <Button
            variant="contained"
            color="success"
            onClick={() => setShowCreateDialog(true)}
            disabled={!isConnected}
            sx={{ justifyContent: 'flex-start', py: 1.5, textAlign: 'left', height: '100%' }}
          >
            Створити запит
          </Button>
          {commands.map((command) => (
            <Button
              key={command.id}
              variant="outlined"
              onClick={() => runCommand(command)}
              disabled={!isConnected || activeCommandId !== null}
              sx={{ justifyContent: 'flex-start', py: 1.5, textAlign: 'left', height: '100%' }}
            >
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {command.label}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {command.description}
                </Typography>
              </Box>
            </Button>
          ))}
        </Box>
      </Box>

      {/* Messages */}
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: 'text.secondary' }}>
          Результати
        </Typography>
        <Box
          sx={{
            flex: 1,
            minHeight: 350,
            maxHeight: 500,
            bgcolor: '#fafafa',
            borderRadius: 1,
            border: '1px solid',
            borderColor: 'divider',
            p: 2,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {messages.length === 0 ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <Typography color="text.secondary">Вибери команду, щоб розпочати</Typography>
            </Box>
          ) : (
            <>
              {messages.map((message) => (
                <Box
                  key={message.id}
                  sx={{
                    display: 'flex',
                    justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  <Card
                    sx={{
                      maxWidth: '80%',
                      bgcolor: message.role === 'user' ? 'primary.main' : 'white',
                      color: message.role === 'user' ? 'white' : 'text.primary',
                    }}
                  >
                    <CardContent sx={{ py: 1.5, px: 2, '&:last-child': { pb: 1.5 } }}>
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          mb: 0.5,
                          opacity: 0.7,
                          fontWeight: 600,
                        }}
                      >
                        {message.role === 'user' ? 'Твоя команда' : 'Відповідь'}
                      </Typography>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>
                        {message.content}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              ))}
              {activeCommandId && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
                  <CircularProgress size={24} />
                </Box>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </Box>
      </Box>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onClose={() => setShowCreateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Створити запит</DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {createError && (
            <Alert severity="error" onClose={() => setCreateError(null)} sx={{ mb: 2 }}>
              {createError}
            </Alert>
          )}
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label="Ім'я"
              placeholder="Іван Петренко"
              value={formData.clientName}
              onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
              disabled={isCreating}
            />
            <TextField
              fullWidth
              label="Телефон"
              placeholder="+380961234567"
              value={formData.clientPhone}
              onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
              disabled={isCreating}
            />
            <TextField
              fullWidth
              label="Email"
              placeholder="ivan@example.com"
              type="email"
              value={formData.clientEmail}
              onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
              disabled={isCreating}
            />
            <TextField
              fullWidth
              label="Опис"
              placeholder="Шукаю квартиру терміново"
              multiline
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={isCreating}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setShowCreateDialog(false)} disabled={isCreating}>
            Скасувати
          </Button>
          <Button
            onClick={createClientFromMessage}
            variant="contained"
            color="success"
            disabled={isCreating}
            endIcon={isCreating ? <CircularProgress size={20} /> : <SendIcon />}
          >
            {isCreating ? '...' : 'Створити'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
