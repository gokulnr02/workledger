import { Box, Typography } from '@mui/material'

export default function PageHeader({ title, description, breadcrumb, actions }) {
  return (
    <Box sx={{
      display: 'flex',
      alignItems: { xs: 'flex-start', sm: 'center' },
      justifyContent: 'space-between',
      gap: 2,
      mb: 3,
      flexWrap: 'wrap',
    }}>
      <Box sx={{ minWidth: 0 }}>
        {breadcrumb && (
          <Typography sx={{ color: 'text.secondary', fontSize: 'var(--font-size-xs)', mb: 0.75 }}>
            {breadcrumb}
          </Typography>
        )}
        <Typography component="h1" sx={{
          fontSize: { xs: 24, md: 28 },
          lineHeight: 1.15,
          letterSpacing: '-0.03em',
          fontWeight: 800,
        }}>
          {title}
        </Typography>
        {description && (
          <Typography sx={{ color: 'text.secondary', fontSize: 'var(--font-size-base)', mt: 0.75 }}>
            {description}
          </Typography>
        )}
      </Box>
      {actions && <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{actions}</Box>}
    </Box>
  )
}
