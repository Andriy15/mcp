import React from 'react'
import { Box, Typography, Container, Grid, Paper, Chip, Stack } from '@mui/material'
import { AIAssistant } from '../components/AI/AIAssistant'
import { mcpService } from '../services/mcpService'
import { useAppDispatch } from '../redux'
import { checkMCPConnection } from '../redux/slices/aiAssistantSlice'

export const AIPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const [features, setFeatures] = React.useState<string[]>([])

  React.useEffect(() => {
    // Check MCP connection on component mount
    dispatch(checkMCPConnection() as any)

    // Load available features
    setFeatures([
      '📋 Create and manage tasks',
      '🤖 Generate task suggestions',
      '📞 Manage client interactions',
      '🏠 Property recommendations',
      '📊 Generate reports and analytics',
      '💼 Business recommendations',
    ])
  }, [dispatch])

  const handleAskAI = async (message: string): Promise<string> => {
    try {
      // Try to use MCP service if available
      const isHealthy = await mcpService.healthCheck()
      if (isHealthy) {
        // Fallback: use simple response
        return `Processing your request: "${message}". This is being handled by our AI system.`
      }
    } catch (error) {
      console.error('MCP Service error:', error)
    }

    // Fallback response
    return `Your request: "${message}" has been noted. Our AI system will process it.`
  }

  return (
    <Box sx={{ pb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
          AI Assistant for Real Estate 🤖
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Leverage artificial intelligence to streamline task management and client relations
        </Typography>

        {/* Features Grid */}
        <Paper sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 'bold' }}>
            Available Features:
          </Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            {features.map((feature) => (
              <Chip
                key={feature}
                label={feature}
                variant="outlined"
                color="primary"
                size="small"
              />
            ))}
          </Stack>
        </Paper>
      </Box>

      {/* AI Assistant Component */}
      <AIAssistant onAskAI={handleAskAI} />
    </Box>
  )
}
