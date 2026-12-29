import { Avatar, Box, Chip, Grid, Paper, Typography } from '@mui/material'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/Common/PageHeader'

export default function Profile() {
  const { user, company } = useAuth()
  return (
    <Box>
      <PageHeader title="User profile" description="Review your account and workspace information." breadcrumb="Account / Profile" />
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3, textAlign: 'center' }}>
            <Avatar sx={{ width: 84, height: 84, mx: 'auto', mb: 1.5, bgcolor: 'var(--primary-color)', borderRadius: 4, fontSize: 30, fontWeight: 850 }}>
              {user?.name?.[0]}
            </Avatar>
            <Typography sx={{ fontSize: 20, fontWeight: 850 }}>{user?.name}</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: 13, mt: 0.25 }}>{user?.email}</Typography>
            <Chip label={user?.role} size="small" sx={{ mt: 1.5, bgcolor: '#EEF2FF', color: '#6366F1', fontWeight: 850 }} />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
            <Typography sx={{ fontSize: 15, fontWeight: 850, mb: 2 }}>Account information</Typography>
            <Grid container spacing={2.5}>
              {[
                ['Full name', user?.name], ['Email address', user?.email], ['Username', user?.username],
                ['Mobile number', user?.mobile], ['Company', company?.companyName], ['Company ID', company?.companyId],
              ].map(([label, value]) => (
                <Grid key={label} size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                    <Typography sx={{ color: 'text.secondary', fontSize: 10.5, mb: 0.25 }}>{label}</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, overflowWrap: 'anywhere' }}>{value || '—'}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
