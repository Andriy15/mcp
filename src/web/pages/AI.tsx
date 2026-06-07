import type { FC } from 'react'
import { Box, Typography } from '@mui/material'
import { SmartToy as AIIcon } from '@mui/icons-material'
import { AIAssistant } from '../components/AI/AIAssistant'

export const AIPage: FC = () => (
  <Box sx={{ pb: 4 }}>
    <Box sx={{ mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <AIIcon sx={{ fontSize: '2.5rem', color: 'primary.main' }} />
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          ШІ-асистент
        </Typography>
      </Box>
      <Typography sx={{ color: 'text.secondary', maxWidth: '600px', fontSize: '0.95rem' }}>
        Управляй запитами клієнтів через готові команди
      </Typography>
    </Box>
    <AIAssistant />
  </Box>
)

