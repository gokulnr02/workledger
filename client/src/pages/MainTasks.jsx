import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert, Avatar, Box, Button, Chip, Drawer, Grid, IconButton, MenuItem,
  Pagination, Paper, Skeleton, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography,
} from '@mui/material'
import StraightenIcon from '@mui/icons-material/Straighten'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import VisibilityIcon from '@mui/icons-material/Visibility'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'
import { getEmployees } from '../services/employeeService'
import { createMainTask, deleteMainTask, getMainTasks, updateMainTask } from '../services/mainTaskService'
import PageHeader from '../components/Common/PageHeader'
import FormHeader from '../components/Common/FormHeader'
import FormFooter from '../components/Common/FormFooter'
import DetailSection from '../components/View/DetailSection'
import DetailField from '../components/View/DetailField'

const taskTypes = [
  { key: 'SQUARE_FEET', title: 'Square Feet', description: 'Manage square-feet-based customer transactions.', color: '#6366F1', icon: StraightenIcon },
  { key: 'FIXED_RENT', title: 'Fixed Rent', description: 'Manage fixed rental customer transactions.', color: '#10B981', icon: AccountBalanceWalletIcon },
  { key: 'DAILY_RENT', title: 'Daily Rent Basis', description: 'Manage daily rental operations with vehicles and employees.', color: '#F59E0B', icon: LocalShippingIcon },
]

const blankForm = {
  taskType: 'SQUARE_FEET', customerName: '', place: '', customerPhone: '',
  description: '', squareFeet: '', amount: '', vehicles: [], employees: [], status: 'ACTIVE',
}

function photoUrl(photo) {
  if (!photo) return ''
  if (photo.startsWith('http')) return photo
  return `http://localhost:5000${photo}`
}

export default function MainTasks() {
  const { taskType } = useParams()
  const navigate = useNavigate()
  const [activeEmployees, setActiveEmployees] = useState([])
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(blankForm)
  const [editingId, setEditingId] = useState(null)
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [detail, setDetail] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')

  const selectedType = taskTypes.find((item) => item.key === taskType)
  const loadTasks = async () => {
    if (!taskType) return
    setLoading(true)
    try {
      const { data } = await getMainTasks({ taskType, page, limit: 10, search, status, from, to })
      setItems(data.data.items)
      setPages(data.data.pages)
      setTotal(data.data.total)
      setError('')
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  useEffect(() => { loadTasks() }, [taskType, page, search, status, from, to])
  useEffect(() => {
    if (taskType === 'DAILY_RENT') {
      getEmployees({ limit: 100, status: 'ACTIVE' })
        .then(({ data }) => setActiveEmployees(data.data.items))
        .catch(() => setActiveEmployees([]))
    }
  }, [taskType])

  const openCreate = (type = taskType) => {
    setForm({ ...blankForm, taskType: type, vehicles: type === 'DAILY_RENT' ? [{ vehicleType: '', vehicleNumber: '', vehicleCount: 1 }] : [] })
    setEditingId(null)
    setPhotoPreview('')
    setFormOpen(true)
  }
  const openEdit = (task) => {
    setForm({
      taskType: task.taskType, customerName: task.customerName, place: task.place,
      customerPhone: task.customerPhone, description: task.description || '',
      squareFeet: task.squareFeet ?? '', amount: task.amount ?? '',
      vehicles: task.vehicles?.length ? task.vehicles : [],
      employees: task.employees?.map((employee) => employee.employeeId) || [],
      status: task.status,
    })
    setEditingId(task._id)
    setPhotoPreview(task.photo ? photoUrl(task.photo) : '')
    setFormOpen(true)
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const payload = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'vehicles' || key === 'employees') payload.append(key, JSON.stringify(value))
        else if (value !== '' && value !== null) payload.append(key, value)
      })
      if (form.photo === '') payload.append('photo', '')
      const photo = event.currentTarget.elements.photo?.files?.[0]
      if (photo) payload.append('photo', photo)
      if (editingId) await updateMainTask(editingId, payload)
      else await createMainTask(payload)
      setFormOpen(false)
      await loadTasks()
    } catch (err) { setError(err.message) }
  }

  const remove = async (id) => {
    try { await deleteMainTask(id); await loadTasks() } catch (err) { setError(err.message) }
  }

  const vehicleCount = useMemo(() => form.vehicles.reduce((total, vehicle) => total + Number(vehicle.vehicleCount || 0), 0), [form.vehicles])

  if (!taskType) {
    return (
      <Box>
        <PageHeader title="Main Task" description="Choose a task type to create and manage customer transactions." breadcrumb="Workspace / Operations" />
        <Grid container spacing={3}>
          {taskTypes.map((type) => {
            const Icon = type.icon
            return (
              <Grid key={type.key} size={{ xs: 12, md: 4 }}>
                <Paper elevation={0}
                  sx={{
                    height: 300, p: 3, borderRadius: 4, overflow: 'hidden', position: 'relative', color: '#fff',
                    background: `linear-gradient(145deg, ${type.color}, ${type.key === 'DAILY_RENT' ? '#EA580C' : type.key === 'FIXED_RENT' ? '#059669' : '#4338CA'})`,
                    transition: 'transform .22s ease, box-shadow .22s ease',
                    '&:hover': { transform: 'translateY(-6px)', boxShadow: `0 24px 55px ${type.color}55` },
                  }}>
                  <Box sx={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', right: -70, top: -80, bgcolor: 'rgba(255,255,255,.09)' }} />
                  <Avatar sx={{ width: 54, height: 54, bgcolor: 'rgba(255,255,255,.16)', borderRadius: 3 }}><Icon /></Avatar>
                  <Typography sx={{ mt: 3, fontSize: 24, fontWeight: 850 }}>{type.title}</Typography>
                  <Typography sx={{ mt: 1, color: 'rgba(255,255,255,.82)', fontSize: 13.5, lineHeight: 1.65, maxWidth: 280 }}>{type.description}</Typography>
                  <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(`/main-task/${type.key}`)}
                    sx={{ position: 'absolute', left: 24, bottom: 24, bgcolor: '#fff', color: type.color, fontWeight: 850, '&:hover': { bgcolor: '#fff' } }}>
                    Add task
                  </Button>
                </Paper>
              </Grid>
            )
          })}
        </Grid>
      </Box>
    )
  }

  return (
    <Box>
      <PageHeader
        title={`${selectedType?.title} Records`}
        breadcrumb={`Main Task / ${selectedType?.title}`}
        description="Search and manage customer transaction records."
        actions={<Button variant="contained" startIcon={<AddIcon />} onClick={() => openCreate(taskType)}>Add {selectedType?.title}</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ display: 'flex', gap: 1.25, mb: 2.5, flexWrap: 'wrap' }}>
        <TextField size="small" label="Search" value={search} onChange={(event) => setSearch(event.target.value)} sx={{ width: { xs: '100%', sm: 220 } }} />
        <TextField select size="small" label="Status" value={status} onChange={(event) => setStatus(event.target.value)} sx={{ width: { xs: 'calc(50% - 5px)', sm: 150 } }}>
          <MenuItem value="">All</MenuItem><MenuItem value="ACTIVE">Active</MenuItem><MenuItem value="COMPLETED">Completed</MenuItem><MenuItem value="CANCELLED">Cancelled</MenuItem>
        </TextField>
        <TextField size="small" type="date" label="From" value={from} onChange={(event) => setFrom(event.target.value)} InputLabelProps={{ shrink: true }} sx={{ width: { xs: 'calc(50% - 5px)', sm: 150 } }} />
        <TextField size="small" type="date" label="To" value={to} onChange={(event) => setTo(event.target.value)} InputLabelProps={{ shrink: true }} sx={{ width: { xs: 'calc(50% - 5px)', sm: 150 } }} />
      </Box>
      <TableContainer component={Paper} sx={{ border: '1px solid', borderColor: 'divider', overflowX: 'auto' }}>
        <Table sx={{ minWidth: 900 }}>
          <TableHead sx={{ bgcolor: 'action.hover' }}>
            <TableRow>{['Task ID','Type','Customer','Place','Phone',taskType === 'SQUARE_FEET' ? 'Square feet' : taskType === 'DAILY_RENT' ? 'Vehicles / Employees' : 'Created','Created','Status','Actions'].map((label) => <TableCell key={label} sx={{ fontSize: 11.5, fontWeight: 850, color: 'text.secondary' }}>{label}</TableCell>)}</TableRow>
          </TableHead>
          <TableBody>
            {loading ? [1,2,3].map((row) => <TableRow key={row}>{[1,2,3,4,5,6,7,8,9].map((cell) => <TableCell key={cell}><Skeleton /></TableCell>)}</TableRow>) :
              items.map((task) => (
                <TableRow key={task._id} hover onDoubleClick={() => setDetail(task)} sx={{ cursor: 'pointer' }}>
                  <TableCell sx={{ color: '#6366F1', fontWeight: 850 }}>{task.taskId}</TableCell>
                  <TableCell>{selectedType?.title}</TableCell><TableCell>{task.customerName}</TableCell>
                  <TableCell>{task.place}</TableCell><TableCell>{task.customerPhone}</TableCell>
                  <TableCell>{taskType === 'SQUARE_FEET' ? task.squareFeet : taskType === 'DAILY_RENT' ? `${task.vehicles?.reduce((n,v)=>n+Number(v.vehicleCount||0),0) || 0} / ${task.employees?.length || 0}` : new Date(task.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(task.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell><Chip size="small" label={task.status} /></TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => setDetail(task)}><VisibilityIcon sx={{ fontSize: 18 }} /></IconButton>
                    <IconButton size="small" onClick={() => openEdit(task)}><EditIcon sx={{ fontSize: 18 }} /></IconButton>
                    <IconButton size="small" color="error" onClick={() => remove(task._id)}><DeleteIcon sx={{ fontSize: 18 }} /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            {!loading && !items.length && <TableRow><TableCell colSpan={9} align="center" sx={{ py: 8 }}>No task records found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, flexWrap: 'wrap' }}>
        <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{total} records</Typography>
        <Pagination count={Math.max(pages,1)} page={page} onChange={(_, value) => setPage(value)} />
      </Box>

      <Drawer anchor="right" open={formOpen} onClose={() => setFormOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 520 }, p: { xs: 2.5, sm: 3 } } }}>
        <FormHeader title={`${editingId ? 'Edit' : 'Create'} ${selectedType?.title} Task`} description="Customer and operation details" onClose={() => setFormOpen(false)} />
        <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
          {form.taskType === 'SQUARE_FEET' && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth required type="number" inputProps={{ min: 0.01, step: 0.01 }} label="Square feet" value={form.squareFeet} onChange={(event) => setForm({ ...form, squareFeet: event.target.value })} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth required type="number" inputProps={{ min: 0, step: 0.01 }} label="Amount" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></Grid>
            </Grid>
          )}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth required label="Customer name" value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth required label="Place" value={form.place} onChange={(event) => setForm({ ...form, place: event.target.value })} /></Grid>
          </Grid>
          <TextField required label="Customer phone" value={form.customerPhone} onChange={(event) => setForm({ ...form, customerPhone: event.target.value })} />
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1 }}>Photo</Typography>
            {photoPreview && <Box sx={{ position: 'relative', mb: 1, width: 120, height: 90 }}><img src={photoPreview} alt="Task" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} /><IconButton size="small" onClick={() => { setPhotoPreview(''); setForm({ ...form, photo: '' }) }} sx={{ position: 'absolute', right: -8, top: -8, bgcolor: 'background.paper' }}><CloseIcon fontSize="small" /></IconButton></Box>}
            <TextField fullWidth name="photo" type="file" inputProps={{ accept: 'image/jpeg,image/png,image/webp' }} onChange={(event) => setPhotoPreview(event.target.files[0] ? URL.createObjectURL(event.target.files[0]) : '')} />
          </Box>
          <TextField multiline rows={4} label="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />

          {form.taskType === 'DAILY_RENT' && (
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 850, mb: 1 }}>Vehicles</Typography>
              {form.vehicles.map((vehicle, index) => (
                <Paper key={index} variant="outlined" sx={{ p: 1.5, mb: 1.25, borderRadius: 2 }}>
                  <Grid container spacing={1}>
                    <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth required label="Vehicle type" value={vehicle.vehicleType} onChange={(event) => setForm({ ...form, vehicles: form.vehicles.map((item, i) => i === index ? { ...item, vehicleType: event.target.value } : item) })} /></Grid>
                    <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth required label="Vehicle number" value={vehicle.vehicleNumber} onChange={(event) => setForm({ ...form, vehicles: form.vehicles.map((item, i) => i === index ? { ...item, vehicleNumber: event.target.value } : item) })} /></Grid>
                    <Grid size={{ xs: 9, sm: 3 }}><TextField fullWidth required type="number" inputProps={{ min: 1 }} label="Count" value={vehicle.vehicleCount} onChange={(event) => setForm({ ...form, vehicles: form.vehicles.map((item, i) => i === index ? { ...item, vehicleCount: Number(event.target.value) } : item) })} /></Grid>
                    <Grid size={{ xs: 3, sm: 1 }}><IconButton color="error" onClick={() => setForm({ ...form, vehicles: form.vehicles.filter((_, i) => i !== index) })}><DeleteIcon /></IconButton></Grid>
                  </Grid>
                </Paper>
              ))}
              <Button size="small" startIcon={<AddIcon />} onClick={() => setForm({ ...form, vehicles: [...form.vehicles, { vehicleType: '', vehicleNumber: '', vehicleCount: 1 }] })}>Add vehicle</Button>
              <Typography sx={{ fontSize: 13, fontWeight: 850, mt: 2, mb: 1 }}>Employees</Typography>
              <TextField select fullWidth label="Select employees" SelectProps={{ multiple: true }} value={form.employees} onChange={(event) => setForm({ ...form, employees: event.target.value })}
                renderValue={(selected) => selected.map((id) => activeEmployees.find((employee) => employee._id === id)?.employeeName || '').filter(Boolean).join(', ')}>
                {activeEmployees.map((employee) => <MenuItem key={employee._id} value={employee._id}>{employee.employeeName} · {employee.employeeId}</MenuItem>)}
              </TextField>
              <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                <Chip label={`Vehicle count: ${vehicleCount}`} />
                <Chip label={`Employee count: ${form.employees.length}`} />
              </Box>
            </Box>
          )}

          <FormFooter onCancel={() => setFormOpen(false)} submitLabel={editingId ? 'Save changes' : 'Save task'} />
        </Box>
      </Drawer>

      <Drawer anchor="right" open={Boolean(detail)} onClose={() => setDetail(null)} PaperProps={{ sx: { width: { xs: '100%', sm: 520 }, p: { xs: 2.5, sm: 3 } } }}>
        {detail && <>
          <FormHeader title="Task details" description={detail.taskId} onClose={() => setDetail(null)} />
          {detail.photo && <img src={photoUrl(detail.photo)} alt="Task" style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 12, marginBottom: 16 }} />}
          <DetailSection title="Customer information" columns={2}>
            <DetailField label="Customer name" value={detail.customerName} />
            <DetailField label="Mobile number" value={detail.customerPhone} />
            <DetailField label="Place" value={detail.place} fullWidth />
          </DetailSection>
          <DetailSection title="Task information" columns={2}>
            <DetailField label="Task type" value={selectedType?.title} />
            <DetailField label="Status" value={detail.status} />
            {detail.taskType === 'SQUARE_FEET' && <DetailField label="Square feet" value={detail.squareFeet} />}
            {detail.taskType === 'SQUARE_FEET' && <DetailField label="Amount" value={detail.amount} />}
            {detail.description && <DetailField label="Description" value={detail.description} fullWidth />}
          </DetailSection>
          {detail.taskType === 'DAILY_RENT' && <>
            <DetailSection title="Daily rent information" columns={1}>
              <DetailField label="Vehicles" value={detail.vehicles?.map((vehicle) => `${vehicle.vehicleType} · ${vehicle.vehicleNumber} × ${vehicle.vehicleCount}`).join(', ')} />
              <DetailField label="Employees" value={detail.employees?.map((employee) => `${employee.employeeName} (${employee.employeeCode})`).join(', ')} />
            </DetailSection>
          </>}
          <DetailSection title="Audit information" columns={2}>
            <DetailField label="Created by" value={detail.createdBy?.name} />
            <DetailField label="Created date" value={new Date(detail.createdAt).toLocaleString()} />
            <DetailField label="Updated by" value={detail.updatedBy?.name} />
            <DetailField label="Updated date" value={new Date(detail.updatedAt).toLocaleString()} />
          </DetailSection>
        </>}
      </Drawer>
    </Box>
  )
}
