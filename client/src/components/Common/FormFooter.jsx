import { Box, Button } from '@mui/material'

export default function FormFooter({ onCancel, submitLabel = 'Save', loading = false, onSaveAndNew }) {
  return (
    <Box sx={{
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 1,
      pt: 2,
      mt: 2,
      borderTop: '1px solid',
      borderColor: 'divider',
      flexDirection: { xs: 'column-reverse', sm: 'row' },
    }}>
      {onSaveAndNew && <Button type="button" variant="outlined" onClick={onSaveAndNew} disabled={loading}>Save &amp; New</Button>}
      {onCancel && <Button type="button" variant="text" color="inherit" onClick={onCancel}>Cancel</Button>}
      <Button type="submit" variant="contained" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </Button>
    </Box>
  )
}
