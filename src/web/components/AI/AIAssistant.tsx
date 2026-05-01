import React from 'react'
import {
  Paper,
  TextField,
  Button,
  Box,
  Typography,
  Chip,
  CircularProgress,
  Card,
  CardContent,
  Stack,
  Alert,
} from '@mui/material'
import {
  Send as SendIcon,
  SmartToy as AIIcon,
  Clear as ClearIcon,
  CheckCircle as ConnectedIcon,
  Error as DisconnectedIcon,
} from '@mui/icons-material'
import { useAppDispatch, useAIMessages, useAILoading, useAIError, useAIConnected } from '../../redux'
import {
  addMessage,
  clearMessages,
  clearError,
  processClientRequest,
  checkMCPConnection,
} from '../../redux/slices/aiAssistantSlice'

interface AIAssistantProps {
  onAskAI?: (message: string) => Promise<string>
  context?: {
    taskId?: string
    clientId?: string
    propertyId?: string
  }
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ onAskAI, context }) => {
  const [input, setInput] = React.useState('')
  const messages = useAIMessages()
  const isLoading = useAILoading()
  const error = useAIError()
  const isConnected = useAIConnected()
  const dispatch = useAppDispatch()
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  // Check MCP connection on mount
  React.useEffect(() => {
    dispatch(checkMCPConnection() as any)
  }, [dispatch])

  // Auto-scroll to latest message
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim()) return

    // Add user message
    dispatch(addMessage({ role: 'user', content: input }))
    const userMessage = input
    setInput('')

    try {
      // Try to use MCP service first
      if (isConnected && !onAskAI) {
        await dispatch(
          processClientRequest({
            request: userMessage,
            context,
          }) as any
        )
      } else if (onAskAI) {
        // Fallback to provided callback
        const response = await onAskAI(userMessage)
        dispatch(addMessage({ role: 'assistant', content: response }))
      } else {
        dispatch(
          addMessage({
            role: 'assistant',
            content: 'MCP Service unavailable. Please check the connection and try again.',
          })
        )
      }
    } catch (error) {
      dispatch(
        addMessage({
          role: 'assistant',
          content: `Error processing your request: ${error instanceof Error ? error.message : 'Unknown error'}`,
        })
      )
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <Paper sx={{ p: 3, height: '700px', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <AIIcon sx={{ mr: 1, fontSize: '1.5rem', color: 'primary.main' }} />
        <Typography variant="h6">AI Assistant for Real Estate</Typography>
        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
          {isConnected ? (
            <>
              <ConnectedIcon sx={{ color: 'success.main', fontSize: '1.2rem' }} />
              <Typography variant="caption" color="success.main">
                Connected to MCP
              </Typography>
            </>
          ) : (
            <>
              <DisconnectedIcon sx={{ color: 'error.main', fontSize: '1.2rem' }} />
              <Typography variant="caption" color="error.main">
                MCP Offline
              </Typography>
            </>
          )}
          <Button
            size="small"
            startIcon={<ClearIcon />}
            onClick={() => dispatch(clearMessages())}
            variant="outlined"
          >
            Clear
          </Button>
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert
          severity="error"
          onClose={() => dispatch(clearError())}
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>
      )}

      {/* Messages */}
      <Stack
        sx={{
          flex: 1,
          overflowY: 'auto',
          mb: 2,
          p: 1,
          backgroundColor: '#f5f5f5',
          borderRadius: 1,
          gap: 1,
        }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'text.secondary',
            }}
          >
            <Typography>
              Ask me anything about your real estate tasks and projects! 🏠
            </Typography>
          </Box>
        ) : (
          messages.map((msg) => (
            <Card
              key={msg.id}
              sx={{
                mb: 1,
                backgroundColor: msg.role === 'user' ? 'primary.light' : '#fff',
                marginLeft: msg.role === 'user' ? '20%' : 0,
                marginRight: msg.role === 'assistant' ? '20%' : 0,
              }}
            >
              <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 0.5,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 'bold',
                      color: msg.role === 'user' ? 'primary.dark' : 'text.secondary',
                    }}
                  >
                    {msg.role === 'user' ? 'You' : 'AI Assistant'}
                  </Typography>
                  {msg.toolUsed && (
                    <Typography variant="caption" sx={{ color: 'info.main' }}>
                      Tool: {msg.toolUsed}
                    </Typography>
                  )}
                </Box>
                <Typography variant="body2">{msg.content}</Typography>
                <Typography variant="caption" sx={{ color: 'text.disabled', mt: 0.5, display: 'block' }}>
                  {msg.timestamp?.toLocaleTimeString()}
                </Typography>
              </CardContent>
            </Card>
          ))
        )}
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}
        <div ref={messagesEndRef} />
      </Stack>

      {/* Input */}
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          fullWidth
          multiline
          maxRows={3}
          placeholder="Ask me about tasks, clients, properties, or any real estate operations..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
          size="small"
        />
        <Button
          variant="contained"
          onClick={handleSendMessage}
          disabled={isLoading || !input.trim()}
          endIcon={<SendIcon />}
          sx={{ minWidth: '100px' }}
        >
          Send
        </Button>
      </Box>

      {/* Suggestions */}
      <Box>
        <Typography variant="caption" color="text.secondary">
          Quick suggestions:
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
          {[
            'Create a task for property viewing',
            'Suggest follow-up steps',
            'Generate client report',
            'Analyze market trends',
          ].map((suggestion) => (
            <Chip
              key={suggestion}
              label={suggestion}
              size="small"
              onClick={() => setInput(suggestion)}
              variant="outlined"
            />
          ))}
        </Box>
      </Box>
    </Paper>
  )
}
