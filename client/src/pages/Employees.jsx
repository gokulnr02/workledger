import { useEffect, useState } from 'react'
import {
  Alert, Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Drawer, Grid, IconButton, MenuItem, Pagination, Paper,
  Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import GridViewIcon from '@mui/icons-material/GridView'
import TableRowsIcon from '@mui/icons-material/TableRows'
import EditIcon from '@mui/icons-material/Edit'
import VisibilityIcon from '@mui/icons-material/Visibility'
import DeleteIcon from '@mui/icons-material/Delete'
import { createEmployee, deleteEmployee, getEmployees, updateEmployee } from '../services/employeeService'
import PageHeader from '../components/Common/PageHeader'
import FormHeader from '../components/Common/FormHeader'
import FormFooter from '../components/Common/FormFooter'
import DetailSection from '../components/View/DetailSection'
import DetailField from '../components/View/DetailField'

const blank = { employeeName: '', mobileNumber: '', status: 'ACTIVE' }

export default function Employees() {
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [view, setView] = useState('cards')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [form, setForm] = useState(blank)
  const [editingId, setEditingId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getEmployees({ page, limit: 12, search, status })
      setItems(data.data.items)
      setPages(data.data.pages)
      setTotal(data.data.total)
      setError('')
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [page, search, status])

  const openCreate = () => { setForm(blank); setEditingId(null); setDrawerOpen(true) }
  const openEdit = (employee) => {
    setForm({ employeeName: employee.employeeName, mobileNumber: employee.mobileNumber, status: employee.status })
    setEditingId(employee._id)
    setDrawerOpen(true)
  }
  const save = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (editingId) await updateEmployee(editingId, form)
      else await createEmployee(form)
      setDrawerOpen(false)
      await load()
    } catch (err) { setError(err.message) }
  }
  const remove = async () => {
    try { await deleteEmployee(deleteId); setDeleteId(null); await load() }
    catch (err) { setError(err.message); setDeleteId(null) }
  }

  return (
    <Box>
      <PageHeader
        title="Employee Master"
        description={`${total} company employees`}
        breadcrumb="Workspace / Master"
        actions={<Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>Add employee</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5, flexWrap: 'wrap' }}>
        <TextField size="small" label="Search employee" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} sx={{ width: { xs: '100%', sm: 260 } }} />
        <TextField select size="small" label="Status" value={status} onChange={(event) => setStatus(event.target.value)} sx={{ width: { xs: 'calc(100% - 96px)', sm: 150 } }}>
          <MenuItem value="">All statuses</MenuItem><MenuItem value="ACTIVE">Active</MenuItem><MenuItem value="INACTIVE">Inactive</MenuItem>
        </TextField>
        <Box sx={{ ml: { sm: 'auto' }, display: 'flex', border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 0.25 }}>
          <IconButton size="small" color={view === 'cards' ? 'primary' : 'default'} onClick={() => setView('cards')}><GridViewIcon fontSize="small" /></IconButton>
          <IconButton size="small" color={view === 'table' ? 'primary' : 'default'} onClick={() => setView('table')}><TableRowsIcon fontSize="small" /></IconButton>
        </Box>
      </Box>

      {loading ? (
        <Grid container spacing={2}>{[1,2,3,4].map((item) => <Grid key={item} size={{ xs: 12, sm: 6, lg: 3 }}><Skeleton variant="rounded" height={210} /></Grid>)}</Grid>
      ) : view === 'cards' ? (
        <Grid container spacing={2}>
          {items.map((employee) => (
            <Grid key={employee._id} size={{ xs: 12, sm: 6, lg: 3 }}>
              <Paper elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: 3, transition: 'all .18s', '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 16px 35px rgba(15,23,42,.07)' } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Avatar sx={{ width: 48, height: 48, bgcolor: '#EEF2FF', color: '#6366F1', fontWeight: 850 }}>{employee.employeeName[0]}</Avatar>
                  <Chip size="small" label={employee.status} sx={{ bgcolor: employee.status === 'ACTIVE' ? '#ECFDF5' : '#F1F5F9', color: employee.status === 'ACTIVE' ? '#059669' : '#64748B', fontWeight: 800 }} />
                </Box>
                <Typography sx={{ mt: 2, fontSize: 15, fontWeight: 850 }}>{employee.employeeName}</Typography>
                <Typography sx={{ mt: 0.5, color: 'text.secondary', fontSize: 12.5 }}>{employee.mobileNumber}</Typography>
                <Typography sx={{ mt: 1.5, fontSize: 11, color: '#6366F1', fontWeight: 850 }}>{employee.employeeId}</Typography>
                <Box sx={{ display: 'flex', gap: 0.5, mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                  <IconButton size="small" onClick={() => setDetail(employee)} aria-label="View"><VisibilityIcon sx={{ fontSize: 18 }} /></IconButton>
                  <IconButton size="small" onClick={() => openEdit(employee)} aria-label="Edit"><EditIcon sx={{ fontSize: 18 }} /></IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteId(employee._id)} aria-label="Delete"><DeleteIcon sx={{ fontSize: 18 }} /></IconButton>
                </Box>
              </Paper>
            </Grid>
          ))}
          {!items.length && <Grid size={{ xs: 12 }}><Paper sx={{ p: 6, textAlign: 'center' }}><Typography fontWeight={850}>No employees found</Typography></Paper></Grid>}
        </Grid>
      ) : (
        <TableContainer component={Paper} sx={{ border: '1px solid', borderColor: 'divider' }}>
          <Table sx={{ minWidth: 720 }}>
            <TableHead><TableRow>{['Employee ID','Employee name','Mobile','Status','Created','Actions'].map((label) => <TableCell key={label} sx={{ fontWeight: 850, color: 'text.secondary' }}>{label}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {items.map((employee) => (
                <TableRow key={employee._id} hover>
                  <TableCell sx={{ color: '#6366F1', fontWeight: 850 }}>{employee.employeeId}</TableCell>
                  <TableCell>{employee.employeeName}</TableCell><TableCell>{employee.mobileNumber}</TableCell>
                  <TableCell><Chip size="small" label={employee.status} /></TableCell>
                  <TableCell>{new Date(employee.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => setDetail(employee)}><VisibilityIcon sx={{ fontSize: 18 }} /></IconButton>
                    <IconButton size="small" onClick={() => openEdit(employee)}><EditIcon sx={{ fontSize: 18 }} /></IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteId(employee._id)}><DeleteIcon sx={{ fontSize: 18 }} /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}><Pagination count={Math.max(pages,1)} page={page} onChange={(_, value) => setPage(value)} /></Box>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 420 }, p: 3 } }}>
        <FormHeader title={editingId ? 'Edit employee' : 'Add employee'} description="Employee details are scoped to your company." onClose={() => setDrawerOpen(false)} />
        <Box component="form" onSubmit={save} sx={{ display: 'grid', gap: 2 }}>
          <TextField required label="Employee name" value={form.employeeName} onChange={(event) => setForm({ ...form, employeeName: event.target.value })} />
          <TextField required label="Mobile number" value={form.mobileNumber} onChange={(event) => setForm({ ...form, mobileNumber: event.target.value })} />
          <TextField select label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><MenuItem value="ACTIVE">Active</MenuItem><MenuItem value="INACTIVE">Inactive</MenuItem></TextField>
          <FormFooter onCancel={() => setDrawerOpen(false)} submitLabel={editingId ? 'Save changes' : 'Save employee'} />
        </Box>
      </Drawer>
      <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} PaperProps={{ sx: { width: { xs: 'calc(100% - 32px)', sm: 420 }, borderRadius: 3 } }}>
        {detail && <>
          <DialogTitle sx={{ fontWeight: 850, pb: 1 }}>Employee details</DialogTitle>
          <DialogContent>
            <DetailSection title="Employee information" columns={2}>
              <DetailField label="Employee ID" value={detail.employeeId} />
              <DetailField label="Employee name" value={detail.employeeName} />
              <DetailField label="Mobile number" value={detail.mobileNumber} />
              <DetailField label="Status" value={detail.status} />
              <DetailField label="Created date" value={new Date(detail.createdAt).toLocaleString()} />
              <DetailField label="Updated date" value={new Date(detail.updatedAt).toLocaleString()} />
            </DetailSection>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}><Button onClick={() => setDetail(null)}>Close</Button></DialogActions>
        </>}
      </Dialog>
      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)}><DialogTitle>Delete employee?</DialogTitle><DialogContent>This employee will be soft deleted and set inactive.</DialogContent><DialogActions><Button onClick={() => setDeleteId(null)}>Cancel</Button><Button color="error" variant="contained" onClick={remove}>Delete</Button></DialogActions></Dialog>
    </Box>
  )
}
