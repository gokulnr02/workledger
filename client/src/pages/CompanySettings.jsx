import { useEffect, useState } from 'react'
import { Alert, Box, Button, Grid, Paper, Snackbar, TextField, Typography } from '@mui/material'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const defaults = {
  menuBackground: '#1E293B', menuText: '#FFFFFF', headerBackground: '#FFFFFF', headerText: '#111827',
  primaryColor: '#6366F1', secondaryColor: '#8B5CF6', pageBackground: '#F8FAFC', textColor: '#0F172A',
}
const sections = [
  ['Brand colors', [['primaryColor','Primary color'],['secondaryColor','Secondary color']]],
  ['Navigation', [['menuBackground','Menu background'],['menuText','Menu text']]],
  ['Header', [['headerBackground','Header background'],['headerText','Header text']]],
  ['General', [['pageBackground','Page background'],['textColor','General text']]],
]

export default function CompanySettings() {
  const { company, theme, setTheme, user } = useAuth()
  const [companyName, setCompanyName] = useState(company?.companyName || '')
  const [themeForm, setThemeForm] = useState(theme || defaults)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setCompanyName(company?.companyName || '')
    setThemeForm(theme || defaults)
  }, [company, theme])

  const save = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const { data } = await api.put('/api/company', { companyName, theme: themeForm })
      setTheme(data.data.theme)
      setMessage(data.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (user?.role !== 'SUPER_ADMIN') return <Alert severity="warning">Only a SUPER_ADMIN can update company settings.</Alert>

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: { xs: 26, md: 30 }, lineHeight: 1.12, letterSpacing: '-.035em', fontWeight: 850 }}>Company settings</Typography>
          <Typography sx={{ color: 'text.secondary', mt: 0.75 }}>Customize your company identity and application branding.</Typography>
        </Box>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
      <Box component="form" onSubmit={save}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 7 }}>
            <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
              <Typography sx={{ fontSize: 15, fontWeight: 850, mb: 2 }}>Company details</Typography>
              <TextField fullWidth label="Company name" value={companyName} onChange={(event) => setCompanyName(event.target.value)} />
              {sections.map(([title, fields]) => (
                <Box key={title} sx={{ mt: 3 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 850, mb: 1.25 }}>{title}</Typography>
                  <Grid container spacing={1.5}>
                    {fields.map(([key, label]) => (
                      <Grid key={key} size={{ xs: 12, sm: 6 }}>
                        <Box sx={{ p: 1.25, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Box component="input" type="color" value={themeForm[key] || defaults[key]} onChange={(event) => setThemeForm({ ...themeForm, [key]: event.target.value })}
                            aria-label={label} sx={{ width: 44, height: 44, p: 0.25, border: 0, borderRadius: 1.5, cursor: 'pointer', background: 'none' }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontSize: 12, fontWeight: 800 }}>{label}</Typography>
                            <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.25 }}>{(themeForm[key] || defaults[key]).toUpperCase()}</Typography>
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              ))}
              <Box sx={{ display: 'flex', gap: 1, mt: 3, flexWrap: 'wrap' }}>
                <Button type="submit" variant="contained" startIcon={<SaveOutlinedIcon />} disabled={saving} sx={{ minWidth: 150 }}>
                  {saving ? 'Saving...' : 'Save changes'}
                </Button>
                <Button onClick={() => setThemeForm(defaults)} startIcon={<RestartAltIcon />} color="inherit">Reset defaults</Button>
              </Box>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, lg: 5 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3, position: { lg: 'sticky' }, top: 112 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 850, mb: 1.5 }}>Application preview</Typography>
              <Box sx={{ height: 430, borderRadius: 2.5, overflow: 'hidden', border: '1px solid', borderColor: 'divider', bgcolor: themeForm.pageBackground }}>
                <Box sx={{ height: 46, px: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: themeForm.headerBackground, color: themeForm.headerText, borderBottom: '1px solid rgba(148,163,184,.22)' }}>
                  <Typography sx={{ fontSize: 10.5, fontWeight: 850 }}>{companyName || 'Your Company'}</Typography>
                  <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: themeForm.primaryColor }} />
                </Box>
                <Box sx={{ height: 384, display: 'flex' }}>
                  <Box sx={{ width: 92, p: 1.25, bgcolor: themeForm.menuBackground, color: themeForm.menuText }}>
                    <Typography sx={{ fontSize: 7.5, opacity: 0.65, fontWeight: 900, mb: 1 }}>WORKSPACE</Typography>
                    {['Overview','People','Settings'].map((item, index) => (
                      <Box key={item} sx={{ px: 0.75, py: 0.8, mb: 0.5, borderRadius: 1, fontSize: 8.5, bgcolor: index === 0 ? 'rgba(99,102,241,.28)' : 'transparent' }}>{item}</Box>
                    ))}
                  </Box>
                  <Box sx={{ flex: 1, p: 1.5, color: themeForm.textColor }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 850, mb: 1 }}>Dashboard</Typography>
                    <Grid container spacing={0.75}>
                      {[themeForm.primaryColor, themeForm.secondaryColor].map((color, index) => (
                        <Grid key={color} size={{ xs: 6 }}>
                          <Box sx={{ height: 72, borderRadius: 1.5, p: 1, bgcolor: color, color: '#fff' }}>
                            <Typography sx={{ fontSize: 7.5, opacity: 0.75 }}>{index ? 'Completion' : 'Active users'}</Typography>
                            <Typography sx={{ fontSize: 16, fontWeight: 850 }}>{index ? '84%' : '24'}</Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                    <Box sx={{ height: 150, mt: 1, borderRadius: 1.5, p: 1.25, bgcolor: '#fff', border: '1px solid rgba(148,163,184,.18)' }}>
                      <Typography sx={{ fontSize: 8.5, fontWeight: 800 }}>Recent activity</Typography>
                      {[1,2,3].map((row) => (
                        <Box key={row} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1 }}>
                          <Box sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: `${themeForm.primaryColor}22` }} />
                          <Box sx={{ height: 5, flex: 1, borderRadius: 999, bgcolor: '#E2E8F0' }} />
                        </Box>
                      ))}
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.75, mt: 1 }}>
                      <Button size="small" variant="contained" sx={{ minWidth: 70, py: 0.5, fontSize: 8.5, bgcolor: themeForm.primaryColor }}>Primary</Button>
                      <Button size="small" variant="outlined" sx={{ minWidth: 70, py: 0.5, fontSize: 8.5, borderColor: themeForm.secondaryColor, color: themeForm.secondaryColor }}>Secondary</Button>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
      <Snackbar open={Boolean(message)} autoHideDuration={3500} onClose={() => setMessage('')} message={message} />
    </Box>
  )
}
