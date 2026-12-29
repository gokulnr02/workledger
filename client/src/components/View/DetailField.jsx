import { Box, Typography } from '@mui/material'

export default function DetailField({ label, value, fullWidth = false }) {
  return (
    <Box sx={{ gridColumn: fullWidth ? { xs: '1', sm: '1 / -1' } : 'auto', minWidth: 0 }}>
      <Typography sx={{ color: 'text.secondary', fontSize: 'var(--font-size-xs)', mb: 0.5 }}>
        {label}
      </Typography>
      <Typography sx={{
        fontSize: 'var(--font-size-base)',
        fontWeight: 700,
        lineHeight: 1.45,
        overflowWrap: 'anywhere',
      }}>
        {value || '—'}
      </Typography>
    </Box>
  )
}
