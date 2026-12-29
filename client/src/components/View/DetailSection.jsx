import { Box, Typography } from '@mui/material'

export default function DetailSection({ title, columns = 2, children }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography sx={{ fontSize: 'var(--font-size-md)', fontWeight: 800, mb: 1.5 }}>
        {title}
      </Typography>
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: `repeat(${columns}, minmax(0, 1fr))` },
        gap: 2,
        p: 2,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 'var(--radius-lg)',
        bgcolor: 'background.paper',
      }}>
        {children}
      </Box>
    </Box>
  )
}
