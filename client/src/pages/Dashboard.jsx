import { Avatar, Box, Button, Card, CardContent, Chip, Grid, LinearProgress, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import AddIcon from '@mui/icons-material/Add'
import PeopleIcon from '@mui/icons-material/People'
import WorkIcon from '@mui/icons-material/Work'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import SettingsIcon from '@mui/icons-material/Settings'
import { useAuth } from '../context/AuthContext'
import { getDashboardSummary, getRecentTasks } from '../services/dashboardService'
import PageHeader from '../components/Common/PageHeader'

export default function Dashboard() {
  const { user, company } = useAuth()
  const navigate = useNavigate()
  const [summary, setSummary] = useState({ squareFeet: 0, fixedRent: 0, dailyRent: 0, employees: 0 })
  const [recentTasks, setRecentTasks] = useState([])
  useEffect(() => {
    getDashboardSummary().then(({ data }) => setSummary(data.data)).catch(() => {})
    getRecentTasks().then(({ data }) => setRecentTasks(data.data)).catch(() => {})
  }, [])
  const today = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const cards = [
    { label: 'Total employees', value: String(summary.employees), delta: 'Live', icon: PeopleIcon, color: '#6366F1', bg: '#EEF2FF' },
    { label: 'Square feet tasks', value: String(summary.squareFeet), delta: 'Live', icon: WorkIcon, color: '#8B5CF6', bg: '#F5F3FF' },
    { label: 'Fixed and daily tasks', value: String(summary.fixedRent + summary.dailyRent), delta: 'Live', icon: TrendingUpIcon, color: '#06B6D4', bg: '#ECFEFF' },
  ]

  return (
    <Box>
      <PageHeader
        title={`Good morning, ${user?.name?.split(' ')[0] || 'there'}`}
        description={`Here is what is happening in ${company?.companyName || 'your workspace'} · ${today}`}
        breadcrumb="Workspace / Overview"
        actions={user?.role === 'SUPER_ADMIN' ? <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/menus')}>Add menu</Button> : null}
      />

      <Grid container spacing={2.5}>
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Grid key={card.label} size={{ xs: 12, sm: 6, lg: 4 }}>
              <Card sx={{ height: '100%', transition: 'transform .18s ease, box-shadow .18s ease', '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 18px 45px rgba(15,23,42,.08)' } }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ width: 44, height: 44, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: card.bg, color: card.color }}>
                      <Icon fontSize="small" />
                    </Box>
                    <Chip size="small" label={card.delta} sx={{ bgcolor: '#ECFDF5', color: '#059669', fontWeight: 800, height: 24 }} />
                  </Box>
                  <Typography sx={{ mt: 2.5, fontSize: 28, lineHeight: 1, fontWeight: 850 }}>{card.value}</Typography>
                  <Typography sx={{ mt: 0.75, color: 'text.secondary', fontSize: 13 }}>{card.label}</Typography>
                </CardContent>
              </Card>
            </Grid>
          )
        })}

        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: 15, fontWeight: 850 }}>Workspace progress</Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: 12, mt: 0.25 }}>Current week</Typography>
                </Box>
                <Chip size="small" label="On track" sx={{ bgcolor: '#EEF2FF', color: '#6366F1', fontWeight: 800 }} />
              </Box>
              <Box sx={{ height: 210, display: 'flex', alignItems: 'flex-end', gap: { xs: 1, sm: 2 }, px: { xs: 0.5, sm: 2 }, pt: 2 }}>
                {[48, 64, 52, 78, 69, 88, 74].map((height, index) => (
                  <Box key={index} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 1 }}>
                    <Box sx={{ width: '100%', maxWidth: 36, height: `${height}%`, borderRadius: '8px 8px 3px 3px', background: index === 5 ? 'linear-gradient(180deg,#818CF8,#6366F1)' : 'linear-gradient(180deg,#C7D2FE,#A5B4FC)', transition: 'height .35s ease' }} />
                    <Typography sx={{ fontSize: 10.5, color: 'text.secondary' }}>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][index]}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{ fontSize: 15, fontWeight: 850, mb: 2 }}>Quick actions</Typography>
              {[
                ['Manage menus', 'Configure workspace navigation', '/menus', SettingsIcon],
                ['Company settings', 'Update branding and details', '/company-settings', WorkIcon],
                ['View profile', 'Review account information', '/profile', PeopleIcon],
              ].map(([title, description, route, Icon]) => (
                <Box key={title} component="button" type="button" onClick={() => navigate(route)}
                  sx={{
                    width: '100%', border: 0, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'transparent',
                    color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1.5, p: '14px 0',
                    textAlign: 'left', cursor: 'pointer', '&:hover .quick-arrow': { transform: 'translateX(3px)' },
                  }}>
                  <Avatar sx={{ width: 38, height: 38, bgcolor: '#EEF2FF', color: '#6366F1', borderRadius: 2 }}><Icon sx={{ fontSize: 18 }} /></Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 800 }}>{title}</Typography>
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary', mt: 0.25 }}>{description}</Typography>
                  </Box>
                  <ArrowForwardIcon className="quick-arrow" sx={{ fontSize: 18, color: 'text.secondary', transition: 'transform .18s ease' }} />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{ fontSize: 15, fontWeight: 850, mb: 2 }}>Recent activity</Typography>
              {(recentTasks.length ? recentTasks : []).map((task, index) => (
                <Box key={task._id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.25, borderTop: index ? '1px solid' : 0, borderColor: 'divider' }}>
                  <Avatar sx={{ width: 38, height: 38, bgcolor: ['#EEF2FF','#ECFEFF','#F5F3FF'][index % 3], color: ['#6366F1','#0891B2','#8B5CF6'][index % 3], fontSize: 12, fontWeight: 850 }}>{task.customerName?.[0] || 'T'}</Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 750 }}>{task.customerName}</Typography>
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary', mt: 0.25 }}>{task.taskType?.replaceAll('_',' ')} · {task.place} · {new Date(task.createdAt).toLocaleDateString()}</Typography>
                  </Box>
                  <Chip size="small" label={task.taskId} variant="outlined" sx={{ height: 24, fontSize: 10.5 }} />
                </Box>
              ))}
              {!recentTasks.length && <Typography sx={{ color: 'text.secondary', py: 3 }}>No recent task records</Typography>}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: '100%', background: 'linear-gradient(135deg,#EEF2FF,#FAFAFF)' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Chip size="small" label="Setup" sx={{ bgcolor: '#fff', color: '#6366F1', fontWeight: 800 }} />
              <Typography sx={{ fontSize: 17, fontWeight: 850, mt: 1.5 }}>Make this workspace yours</Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 12.5, mt: 0.75, mb: 2 }}>Complete your branding and navigation setup.</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                <Typography sx={{ fontSize: 11.5, fontWeight: 750 }}>Setup progress</Typography>
                <Typography sx={{ fontSize: 11.5, fontWeight: 850 }}>75%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={75} sx={{ height: 7, borderRadius: 999, bgcolor: '#DDD6FE', '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg,#6366F1,#8B5CF6)' } }} />
              <Button variant="text" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/company-settings')} sx={{ mt: 1.5, px: 0 }}>Continue setup</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
