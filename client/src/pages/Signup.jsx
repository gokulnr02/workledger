import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Alert, Box, Button, IconButton, InputAdornment, LinearProgress, TextField, Typography,
} from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { useAuth } from '../context/AuthContext'

const initialTheme = {
  menuBackground: '#1E293B', menuText: '#FFFFFF', headerBackground: '#FFFFFF', headerText: '#111827',
  primaryColor: '#6366F1', secondaryColor: '#8B5CF6', pageBackground: '#F8FAFC', textColor: '#0F172A',
}
const themeFields = [
  ['menuBackground', 'Menu background'], ['menuText', 'Menu text'],
  ['headerBackground', 'Header background'], ['headerText', 'Header text'],
  ['primaryColor', 'Primary color'], ['secondaryColor', 'Secondary color'],
  ['pageBackground', 'Page background'], ['textColor', 'General text'],
]

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', mobile: '', username: '', password: '', companyName: '' })
  const [theme, setTheme] = useState(initialTheme)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const passwordScore = useMemo(() => {
    let score = 0
    if (form.password.length >= 8) score += 1
    if (/[A-Z]/.test(form.password) && /[a-z]/.test(form.password)) score += 1
    if (/\d/.test(form.password)) score += 1
    if (/[^A-Za-z0-9]/.test(form.password)) score += 1
    return score
  }, [form.password])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signup({ ...form, theme })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const passwordLabel = ['Start typing', 'Weak', 'Fair', 'Good', 'Strong'][passwordScore]
  const passwordColor = ['#CBD5E1', '#EF4444', '#F59E0B', '#6366F1', '#10B981'][passwordScore]

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '380px minmax(0,1fr)' }, bgcolor: '#F8FAFC' }}>
      <Box sx={{
        display: { xs: 'none', lg: 'flex' }, position: 'sticky', top: 0, height: '100vh',
        flexDirection: 'column', justifyContent: 'space-between', p: 5, overflow: 'hidden',
        background: 'linear-gradient(155deg,#0F172A 0%,#1E1B4B 58%,#312E81 100%)', color: '#fff',
      }}>
        <Box sx={{ position: 'absolute', width: 280, height: 280, borderRadius: '50%', right: -160, top: 80, background: 'rgba(99,102,241,.32)' }} />
        <Box sx={{ position: 'absolute', width: 220, height: 220, borderRadius: '50%', left: -140, bottom: 80, background: 'rgba(6,182,212,.16)' }} />
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: 'grid', placeItems: 'center', background: '#6366F1', boxShadow: '0 10px 30px rgba(99,102,241,.38)', fontWeight: 900 }}>W</Box>
          <Typography sx={{ fontSize: 18, fontWeight: 850 }}>Workledger</Typography>
        </Box>
        <Box sx={{ position: 'relative' }}>
          <Typography sx={{ fontSize: 42, lineHeight: 1.05, letterSpacing: '-.045em', fontWeight: 850, mb: 2.5 }}>
            A smarter workspace starts here.
          </Typography>
          <Typography sx={{ color: '#CBD5E1', lineHeight: 1.7, mb: 3 }}>
            Create your company workspace, customize your brand, and keep every team aligned.
          </Typography>
          {['Multi-company isolation', 'Custom workspace branding', 'Role-based access'].map((item) => (
            <Box key={item} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25, color: '#E2E8F0', fontSize: 13 }}>
              <CheckCircleIcon sx={{ fontSize: 17, color: '#22D3EE' }} /> {item}
            </Box>
          ))}
        </Box>
        <Typography sx={{ position: 'relative', color: '#94A3B8', fontSize: 12 }}>Trusted, secure workspace setup</Typography>
      </Box>

      <Box sx={{ px: { xs: 2, sm: 4, xl: 6 }, py: { xs: 3, sm: 4 }, minWidth: 0 }}>
        <Box sx={{ display: { xs: 'flex', lg: 'none' }, alignItems: 'center', gap: 1.25, mb: 3 }}>
          <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: 'grid', placeItems: 'center', background: '#6366F1', color: '#fff', fontWeight: 900 }}>W</Box>
          <Typography sx={{ fontSize: 18, fontWeight: 850 }}>Workledger</Typography>
        </Box>
        <Box sx={{ maxWidth: 1120, mx: 'auto' }}>
          <Typography component="h1" sx={{ fontSize: { xs: 28, sm: 34 }, lineHeight: 1.1, letterSpacing: '-.035em', fontWeight: 850 }}>
            Create your workspace
          </Typography>
          <Typography sx={{ color: 'text.secondary', mt: 0.75, mb: 3 }}>
            Set up your company and super administrator account.
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={submit}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: 'minmax(0,1fr) 360px' }, gap: 3, alignItems: 'start' }}>
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 850, mb: 1.25 }}>Personal information</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                  {[
                    ['name', 'Full name'], ['email', 'Email address'], ['mobile', 'Mobile number'], ['username', 'Username'],
                  ].map(([key, label]) => (
                    <TextField
                      key={key} fullWidth required label={label} type={key === 'email' ? 'email' : 'text'}
                      value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                    />
                  ))}
                  <TextField
                    fullWidth required label="Password" type={showPassword ? 'text' : 'password'} value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    InputProps={{ endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword((value) => !value)} edge="end">{showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}</IconButton></InputAdornment> }}
                  />
                  <TextField fullWidth required label="Company name" value={form.companyName} onChange={(event) => setForm({ ...form, companyName: event.target.value })} />
                </Box>
                {form.password && (
                  <Box sx={{ mt: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>Password strength</Typography>
                      <Typography sx={{ fontSize: 11, fontWeight: 800, color: passwordColor }}>{passwordLabel}</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={(passwordScore / 4) * 100} sx={{ height: 5, borderRadius: 999, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: passwordColor } }} />
                  </Box>
                )}

                <Typography sx={{ fontSize: 13, fontWeight: 850, mt: 3, mb: 1.25 }}>Brand customization</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr 1fr' }, gap: 1.25 }}>
                  {themeFields.map(([key, label]) => (
                    <Box key={key} sx={{ p: 1.25, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                      <Box component="input" type="color" value={theme[key]} onChange={(event) => setTheme({ ...theme, [key]: event.target.value })}
                        aria-label={label}
                        sx={{ width: '100%', height: 38, p: 0.25, border: 0, borderRadius: 1.5, cursor: 'pointer', background: 'none' }} />
                      <Typography sx={{ mt: 0.75, fontSize: 10.5, color: 'text.secondary', lineHeight: 1.25 }}>{label}</Typography>
                      <Typography sx={{ mt: 0.25, fontSize: 10.5, fontWeight: 800 }}>{theme[key].toUpperCase()}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box sx={{ position: { xl: 'sticky' }, top: 32 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 850, mb: 1.25 }}>Live workspace preview</Typography>
                <Box sx={{ height: 390, borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: '0 18px 45px rgba(15,23,42,.10)', bgcolor: theme.pageBackground }}>
                  <Box sx={{ height: 48, px: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: theme.headerBackground, color: theme.headerText, borderBottom: '1px solid rgba(148,163,184,.25)' }}>
                    <Typography sx={{ fontSize: 11, fontWeight: 850 }}>{form.companyName || 'Your Company'}</Typography>
                    <Box sx={{ width: 22, height: 22, borderRadius: '50%', bgcolor: theme.primaryColor }} />
                  </Box>
                  <Box sx={{ height: 342, display: 'flex' }}>
                    <Box sx={{ width: 92, p: 1.25, bgcolor: theme.menuBackground, color: theme.menuText }}>
                      <Typography sx={{ fontSize: 8, opacity: 0.62, fontWeight: 900, mb: 1 }}>WORKSPACE</Typography>
                      {['Overview', 'Employees', 'Reports'].map((item, index) => (
                        <Box key={item} sx={{ px: 0.75, py: 0.8, mb: 0.5, borderRadius: 1.25, fontSize: 9, bgcolor: index === 0 ? 'rgba(99,102,241,.28)' : 'transparent' }}>{item}</Box>
                      ))}
                    </Box>
                    <Box sx={{ flex: 1, p: 1.5, color: theme.textColor }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 850, mb: 1 }}>Overview</Typography>
                      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75 }}>
                        {[theme.primaryColor, theme.secondaryColor].map((color, index) => (
                          <Box key={color} sx={{ height: 66, borderRadius: 1.5, p: 1, bgcolor: color, color: '#fff' }}>
                            <Typography sx={{ fontSize: 8, opacity: 0.78 }}>{index ? 'Growth' : 'Workspaces'}</Typography>
                            <Typography sx={{ fontSize: 16, fontWeight: 850 }}>{index ? '84%' : '12'}</Typography>
                          </Box>
                        ))}
                      </Box>
                      <Box sx={{ height: 135, mt: 0.75, borderRadius: 1.5, p: 1.25, bgcolor: '#fff', border: '1px solid rgba(148,163,184,.18)' }}>
                        <Typography sx={{ fontSize: 9, fontWeight: 800 }}>Weekly activity</Typography>
                        <Box sx={{ height: 80, mt: 1, display: 'flex', alignItems: 'end', gap: 0.75 }}>
                          {[42, 70, 52, 86, 64, 92, 78].map((height, index) => (
                            <Box key={index} sx={{ flex: 1, height: `${height}%`, borderRadius: '4px 4px 0 0', bgcolor: index === 5 ? theme.primaryColor : `${theme.primaryColor}55` }} />
                          ))}
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 3, flexWrap: 'wrap' }}>
              <Button type="submit" variant="contained" size="large" disabled={loading} endIcon={!loading && <ArrowForwardIcon />}
                sx={{ height: 48, px: 3, minWidth: { xs: '100%', sm: 210 }, background: 'linear-gradient(135deg,#6366F1,#4F46E5)' }}>
                {loading ? 'Creating workspace...' : 'Create workspace'}
              </Button>
              <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
                Already registered? <Link to="/login" style={{ color: '#6366F1', fontWeight: 800, textDecoration: 'none' }}>Sign in</Link>
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
