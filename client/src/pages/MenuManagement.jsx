import { useEffect, useState } from 'react'
import {
  Alert, Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Drawer, Grid, IconButton, MenuItem, Pagination, Paper,
  Skeleton, Switch, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField, Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import RefreshIcon from '@mui/icons-material/Refresh'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteIcon from '@mui/icons-material/Delete'
import SearchIcon from '@mui/icons-material/Search'
import DashboardIcon from '@mui/icons-material/Dashboard'
import PeopleIcon from '@mui/icons-material/People'
import SettingsIcon from '@mui/icons-material/Settings'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import { createMenu, deleteMenu, getMenus, updateMenu } from '../services/menuService'
import { useAuth } from '../context/AuthContext'

const blankForm = {
  menuName: '', menuCode: '', menuDescription: '', menuIcon: 'Dashboard',
  menuUrl: '/', parentMenuId: '', displayOrder: 0, status: 'ACTIVE',
}
const iconOptions = [
  ['Dashboard', DashboardIcon], ['People', PeopleIcon], ['Settings', SettingsIcon],
  ['ShoppingCart', ShoppingCartIcon],
]

export default function MenuManagement() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState('displayOrder')
  const [sortDirection, setSortDirection] = useState('asc')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [form, setForm] = useState(blankForm)
  const [editingId, setEditingId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getMenus({ page, limit: 10, search, sortField, sortDirection })
      setItems(data.data.items)
      setTotal(data.data.total)
      setPages(data.data.pages)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [page, search, sortField, sortDirection])

  const openCreate = () => { setForm(blankForm); setEditingId(null); setDrawerOpen(true) }
  const openEdit = (menu) => {
    setForm({
      menuName: menu.menuName, menuCode: menu.menuCode, menuDescription: menu.menuDescription || '',
      menuIcon: menu.menuIcon || 'Dashboard', menuUrl: menu.menuUrl,
      parentMenuId: menu.parentMenuId?._id || menu.parentMenuId || '',
      displayOrder: menu.displayOrder, status: menu.status,
    })
    setEditingId(menu._id)
    setDrawerOpen(true)
  }
  const save = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (editingId) await updateMenu(editingId, form)
      else await createMenu(form)
      setDrawerOpen(false)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }
  const remove = async () => {
    try {
      await deleteMenu(deleteId)
      setDeleteId(null)
      await load()
    } catch (err) {
      setError(err.message)
      setDeleteId(null)
    }
  }
  const toggleStatus = async (menu) => {
    try {
      await updateMenu(menu._id, {
        ...menu, parentMenuId: menu.parentMenuId?._id || menu.parentMenuId || null,
        status: menu.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
      })
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (user?.role !== 'SUPER_ADMIN') return <Alert severity="warning">Only a SUPER_ADMIN can manage menus.</Alert>

  const activeCount = items.filter((menu) => menu.status === 'ACTIVE').length
  const parentCount = items.filter((menu) => !menu.parentMenuId).length
  const subCount = items.length - parentCount
  const stats = [
    ['Total menus', total, '#6366F1', '#EEF2FF'],
    ['Active menus', activeCount, '#10B981', '#ECFDF5'],
    ['Inactive menus', Math.max(total - activeCount, 0), '#64748B', '#F1F5F9'],
    ['Parent menus', parentCount, '#8B5CF6', '#F5F3FF'],
  ]

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: { xs: 26, md: 30 }, lineHeight: 1.12, letterSpacing: '-.035em', fontWeight: 850 }}>Menu Management</Typography>
          <Typography sx={{ color: 'text.secondary', mt: 0.75 }}>Manage workspace navigation and organize your application modules.</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, width: { xs: '100%', sm: 'auto' } }}>
          <IconButton onClick={load} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }} aria-label="Refresh"><RefreshIcon /></IconButton>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate} sx={{ flexGrow: { xs: 1, sm: 0 } }}>Add new menu</Button>
        </Box>
      </Box>

      <Grid container spacing={2} mb={3}>
        {stats.map(([label, value, color, background]) => (
          <Grid key={label} size={{ xs: 6, md: 3 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
              <Box sx={{ width: 34, height: 34, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: background, color }}><DashboardIcon sx={{ fontSize: 17 }} /></Box>
              <Typography sx={{ mt: 1.5, fontSize: 23, fontWeight: 850 }}>{value}</Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 11.5, mt: 0.25 }}>{label}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
      <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <TextField
            size="small" label="Search menus" value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1) }}
            sx={{ width: { xs: '100%', sm: 260 }, '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' } }}
            InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} /> }}
          />
          <TextField select size="small" label="Sort" value={sortField} onChange={(event) => setSortField(event.target.value)} sx={{ width: { xs: 'calc(50% - 4px)', sm: 150 } }}>
            <MenuItem value="displayOrder">Display order</MenuItem>
            <MenuItem value="menuName">Name</MenuItem>
            <MenuItem value="menuCode">Code</MenuItem>
            <MenuItem value="status">Status</MenuItem>
          </TextField>
          <TextField select size="small" label="Direction" value={sortDirection} onChange={(event) => setSortDirection(event.target.value)} sx={{ width: { xs: 'calc(50% - 4px)', sm: 120 } }}>
            <MenuItem value="asc">Ascending</MenuItem>
            <MenuItem value="desc">Descending</MenuItem>
          </TextField>
        </Box>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 820 }}>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                {['Icon', 'Menu name', 'Menu code', 'Parent menu', 'Route', 'Order', 'Status', 'Actions'].map((label) => (
                  <TableCell key={label} sx={{ fontSize: 11.5, fontWeight: 850, color: 'text.secondary', borderBottom: 0 }}>{label}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? [1,2,3,4].map((row) => (
                <TableRow key={row}>{[1,2,3,4,5,6,7,8].map((cell) => <TableCell key={cell}><Skeleton variant="text" /></TableCell>)}</TableRow>
              )) : items.map((menu) => {
                const Icon = iconOptions.find(([name]) => name === menu.menuIcon)?.[1] || DashboardIcon
                return (
                  <TableRow key={menu._id} hover sx={{ '&:hover': { bgcolor: 'rgba(99,102,241,.025)' } }}>
                    <TableCell><Avatar sx={{ width: 34, height: 34, borderRadius: 2, bgcolor: '#EEF2FF', color: '#6366F1' }}><Icon sx={{ fontSize: 17 }} /></Avatar></TableCell>
                    <TableCell><Typography sx={{ fontSize: 13, fontWeight: 800 }}>{menu.menuName}</Typography></TableCell>
                    <TableCell><Chip size="small" label={menu.menuCode} variant="outlined" sx={{ height: 24, fontSize: 10.5, fontWeight: 800 }} /></TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: 12.5 }}>{menu.parentMenuId?.menuName || '—'}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: 12.5 }}>{menu.menuUrl}</TableCell>
                    <TableCell>{menu.displayOrder}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Switch checked={menu.status === 'ACTIVE'} onChange={() => toggleStatus(menu)} size="small" />
                        <Chip size="small" label={menu.status} sx={{ height: 24, fontSize: 10.5, bgcolor: menu.status === 'ACTIVE' ? '#ECFDF5' : '#F1F5F9', color: menu.status === 'ACTIVE' ? '#059669' : '#64748B', fontWeight: 800 }} />
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => openEdit(menu)} aria-label="Edit menu"><EditOutlinedIcon sx={{ fontSize: 18 }} /></IconButton>
                      <IconButton size="small" onClick={() => setDeleteId(menu._id)} aria-label="Delete menu" color="error"><DeleteIcon sx={{ fontSize: 18 }} /></IconButton>
                    </TableCell>
                  </TableRow>
                )
              })}
              {!loading && !items.length && (
                <TableRow><TableCell colSpan={8} sx={{ py: 8, textAlign: 'center' }}>
                  <Typography sx={{ fontWeight: 850 }}>No menus found</Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: 12.5, mt: 0.5 }}>Create a menu or adjust your search.</Typography>
                </TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid', borderColor: 'divider', flexWrap: 'wrap', gap: 1 }}>
          <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{total} total menus · {subCount} submenus on this page</Typography>
          <Pagination count={Math.max(pages, 1)} page={page} onChange={(_, value) => setPage(value)} size="small" />
        </Box>
      </Paper>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: { xs: 2.5, sm: 3 } } }}>
        <Typography sx={{ fontSize: 20, fontWeight: 850, mb: 0.5 }}>{editingId ? 'Edit menu' : 'Add new menu'}</Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 12.5, mb: 3 }}>{editingId ? 'Update this workspace navigation item.' : 'Create a navigation item for this workspace.'}</Typography>
        <Box component="form" onSubmit={save} sx={{ display: 'grid', gap: 2 }}>
          <TextField required label="Menu name" value={form.menuName} onChange={(event) => setForm({ ...form, menuName: event.target.value })} />
          <TextField required label="Menu code" value={form.menuCode} onChange={(event) => setForm({ ...form, menuCode: event.target.value.toUpperCase() })} />
          <TextField label="Description" multiline rows={3} value={form.menuDescription} onChange={(event) => setForm({ ...form, menuDescription: event.target.value })} />
          <TextField select label="Menu icon" value={form.menuIcon} onChange={(event) => setForm({ ...form, menuIcon: event.target.value })}>
            {iconOptions.map(([name, Icon]) => <MenuItem key={name} value={name}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Icon sx={{ fontSize: 18 }} />{name}</Box></MenuItem>)}
          </TextField>
          <TextField required label="Menu route" value={form.menuUrl} onChange={(event) => setForm({ ...form, menuUrl: event.target.value })} />
          <TextField select label="Parent menu" value={form.parentMenuId} onChange={(event) => setForm({ ...form, parentMenuId: event.target.value })}>
            <MenuItem value="">None</MenuItem>
            {items.filter((menu) => menu._id !== editingId).map((menu) => <MenuItem key={menu._id} value={menu._id}>{menu.menuName}</MenuItem>)}
          </TextField>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <TextField type="number" label="Display order" value={form.displayOrder} onChange={(event) => setForm({ ...form, displayOrder: Number(event.target.value) })} />
            <TextField select label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <MenuItem value="ACTIVE">Active</MenuItem><MenuItem value="INACTIVE">Inactive</MenuItem>
            </TextField>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Button type="submit" variant="contained" sx={{ flex: 1 }}>{editingId ? 'Save changes' : 'Create menu'}</Button>
            <Button onClick={() => setDrawerOpen(false)} sx={{ flex: 1 }}>Cancel</Button>
          </Box>
        </Box>
      </Drawer>

      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)} PaperProps={{ sx: { width: { xs: 'calc(100% - 32px)', sm: 420 }, borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 850 }}>Delete this menu?</DialogTitle>
        <DialogContent sx={{ color: 'text.secondary', fontSize: 13 }}>This removes the menu from your company's dynamic navigation.</DialogContent>
        <DialogActions sx={{ p: 2 }}><Button onClick={() => setDeleteId(null)}>Cancel</Button><Button color="error" variant="contained" onClick={remove}>Delete menu</Button></DialogActions>
      </Dialog>
    </Box>
  )
}
