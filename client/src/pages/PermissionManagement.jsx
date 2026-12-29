import { useEffect, useState } from 'react'
import { Alert, Box, Button, Checkbox, FormControlLabel, MenuItem, Paper, TextField, Typography } from '@mui/material'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import api from '../services/api'
import PageHeader from '../components/Common/PageHeader'

const codes = ['EMPLOYEE','MAIN_TASK','SQUARE_FEET','FIXED_RENT','DAILY_RENT']
const blankPermissions = codes.map((menuCode) => ({ menuCode, canView: false, canAdd: false, canEdit: false, canDelete: false }))

export default function PermissionManagement() {
  const [role, setRole] = useState('USER')
  const [permissions, setPermissions] = useState(blankPermissions)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/permissions').then(({ data }) => {
      const assignment = data.data.find((item) => item.role === role && !item.userId)
      if (assignment) setPermissions(codes.map((menuCode) => assignment.permissions.find((item) => item.menuCode === menuCode) || { menuCode, canView:false, canAdd:false, canEdit:false, canDelete:false }))
      else setPermissions(blankPermissions)
    }).catch((err) => setError(err.message))
  }, [role])

  const toggle = (index, field) => setPermissions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: !item[field] } : item))

  const save = async () => {
    setError('')
    setMessage('')
    try {
      const { data } = await api.put('/api/permissions', { role, permissions })
      setMessage(data.message)
    } catch (err) { setError(err.message) }
  }

  return (
    <Box>
      <PageHeader title="Permission Management" description="Assign module access to company roles." breadcrumb="Administration / Security" />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
      <TextField select label="Role" value={role} onChange={(event) => setRole(event.target.value)} sx={{ width: 220, mb: 2 }}>
        <MenuItem value="ADMIN">ADMIN</MenuItem><MenuItem value="USER">USER</MenuItem>
      </TextField>
      <Paper variant="outlined" sx={{ borderRadius: 3, overflowX: 'auto' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(180px,1fr) repeat(4,100px)', minWidth: 620, borderBottom: '1px solid', borderColor: 'divider', p: 1.5 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 850 }}>Module</Typography>
          {['View','Add','Edit','Delete'].map((label) => <Typography key={label} sx={{ fontSize: 12, fontWeight: 850, textAlign: 'center' }}>{label}</Typography>)}
        </Box>
        {permissions.map((permission, index) => (
          <Box key={permission.menuCode} sx={{ display: 'grid', gridTemplateColumns: 'minmax(180px,1fr) repeat(4,100px)', minWidth: 620, alignItems: 'center', px: 1.5, py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 800 }}>{permission.menuCode.replaceAll('_',' ')}</Typography>
            {[
              ['canView','View'],['canAdd','Add'],['canEdit','Edit'],['canDelete','Delete']
            ].map(([field]) => (
              <Box key={field} sx={{ textAlign: 'center' }}>
                <FormControlLabel control={<Checkbox checked={Boolean(permission[field])} onChange={() => toggle(index, field)} />} label="" />
              </Box>
            ))}
          </Box>
        ))}
      </Paper>
      <Button variant="contained" startIcon={<SaveOutlinedIcon />} onClick={save} sx={{ mt: 2 }}>Save permissions</Button>
    </Box>
  )
}
