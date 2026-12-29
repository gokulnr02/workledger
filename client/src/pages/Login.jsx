import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Alert, Box, Button, Checkbox, FormControlLabel, IconButton, InputAdornment,
  TextField, Typography,
} from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ ...form, remember })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(420px, 46%) 1fr' }, bgcolor: '#F8FAFC' }}>
      <Box sx={{
        display: { xs: 'none', md: 'flex' }, position: 'relative', overflow: 'hidden',
        flexDirection: 'column', justifyContent: 'space-between', p: 6,
        background: 'linear-gradient(145deg,#111827 0%,#1E1B4B 55%,#312E81 100%)', color: '#fff',
      }}>
        <Box sx={{ position: 'absolute', width: 320, height: 320, borderRadius: '50%', right: -140, top: -120, background: 'rgba(99,102,241,.32)', filter: 'blur(4px)' }} />
        <Box sx={{ position: 'absolute', width: 260, height: 260, borderRadius: '50%', left: -150, bottom: -100, background: 'rgba(6,182,212,.18)', filter: 'blur(2px)' }} />
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#818CF8,#6366F1)', boxShadow: '0 10px 30px rgba(99,102,241,.38)', fontWeight: 900 }}>W</Box>
          <Typography sx={{ fontSize: 18, fontWeight: 850 }}>Workledger</Typography>
        </Box>
        <Box sx={{ position: 'relative', maxWidth: 470 }}>
          <Typography sx={{ fontSize: { md: 48, lg: 58 }, lineHeight: 1.02, letterSpacing: '-.045em', fontWeight: 850, mb: 3 }}>
            One workspace.<br />Every team aligned.
          </Typography>
          <Typography sx={{ color: '#CBD5E1', fontSize: 17, lineHeight: 1.7, maxWidth: 430 }}>
            Plan, manage, and customize your company's operations from a workspace built around your brand.
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5, mt: 4, flexWrap: 'wrap' }}>
            {['Secure by design', 'Tenant isolated', 'Live branding'].map((item) => (
              <Box key={item} sx={{ px: 1.5, py: 0.75, borderRadius: 999, border: '1px solid rgba(255,255,255,.12)', background: 'rgba(255,255,255,.06)', fontSize: 12, color: '#E2E8F0' }}>{item}</Box>
            ))}
          </Box>
        </Box>
        <Typography sx={{ position: 'relative', color: '#94A3B8', fontSize: 12 }}>Protected by secure session authentication</Typography>
      </Box>

      <Box sx={{ display: 'grid', placeItems: 'center', p: { xs: 2.5, sm: 5 } }}>
        <Box sx={{ width: '100%', maxWidth: 430 }}>
          <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1.25, mb: 6 }}>
            <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: 'grid', placeItems: 'center', background: '#6366F1', color: '#fff', fontWeight: 900 }}>W</Box>
            <Typography sx={{ fontSize: 18, fontWeight: 850 }}>Workledger</Typography>
          </Box>
          <Box sx={{ width: 44, height: 44, borderRadius: 3, display: 'grid', placeItems: 'center', mb: 2.5, background: '#EEF2FF', color: '#6366F1' }}>
            <LockOutlinedIcon />
          </Box>
          <Typography component="h1" sx={{ fontSize: { xs: 30, sm: 36 }, lineHeight: 1.1, letterSpacing: '-.035em', fontWeight: 850, mb: 1 }}>Welcome back</Typography>
          <Typography sx={{ color: 'text.secondary', mb: 4 }}>Sign in to continue to your workspace.</Typography>
          {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={submit}>
            <TextField
              fullWidth required label="Username or email" value={form.identifier}
              onChange={(event) => setForm({ ...form, identifier: event.target.value })}
              sx={{ mb: 2.25 }}
            />
            <TextField
              fullWidth required label="Password" type={showPassword ? 'text' : 'password'} value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)} edge="end">
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
              <FormControlLabel control={<Checkbox checked={remember} onChange={(event) => setRemember(event.target.checked)} size="small" />} label={<Typography sx={{ fontSize: 13 }}>Remember me</Typography>} />
              <Typography component="button" type="button" sx={{ border: 0, background: 'none', color: '#6366F1', fontWeight: 750, fontSize: 13, cursor: 'pointer' }}>Forgot password?</Typography>
            </Box>
            <Button
              fullWidth type="submit" variant="contained" size="large" disabled={loading}
              endIcon={!loading && <ArrowForwardIcon />}
              sx={{ mt: 2, height: 48, background: 'linear-gradient(135deg,#6366F1,#4F46E5)', boxShadow: '0 12px 24px rgba(99,102,241,.22)' }}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </Box>
          <Typography sx={{ mt: 3, textAlign: 'center', color: 'text.secondary', fontSize: 14 }}>
            New to Workledger?{' '}
            <Link to="/signup" style={{ color: '#6366F1', fontWeight: 800, textDecoration: 'none' }}>Create a workspace</Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
