import { Box, IconButton, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'

export default function FormHeader({ title, description, onClose, onBack }) {
  return (
    <Box sx={{ pb: 2.5, mb: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {onBack && <IconButton onClick={onBack} aria-label="Back"><ArrowBackIcon /></IconButton>}
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 'var(--font-size-lg)', lineHeight: 1.25, fontWeight: 800 }}>
            {title}
          </Typography>
          {description && (
            <Typography sx={{ mt: 0.75, color: 'text.secondary', fontSize: 'var(--font-size-sm)' }}>
              {description}
            </Typography>
          )}
        </Box>
        {onClose && <IconButton onClick={onClose} aria-label="Close"><CloseIcon /></IconButton>}
      </Box>
    </Box>
  )
}
