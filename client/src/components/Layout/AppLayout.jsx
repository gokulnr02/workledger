import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  AppBar, Avatar, Badge, Box, Collapse, Divider, Drawer, IconButton, List,
  ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem, TextField,
  Toolbar, Tooltip, Typography,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import MenuOpenIcon from '@mui/icons-material/MenuOpen'
import DashboardIcon from '@mui/icons-material/Dashboard'
import PeopleIcon from '@mui/icons-material/People'
import SettingsIcon from '@mui/icons-material/Settings'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import BusinessIcon from '@mui/icons-material/Business'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import LogoutIcon from '@mui/icons-material/Logout'
import SearchIcon from '@mui/icons-material/Search'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import HelpIcon from '@mui/icons-material/Help'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { useAuth } from '../../context/AuthContext'
import { useAppearance } from '../../context/ThemeContext'
import { getMyMenus } from '../../services/menuService'

const expandedWidth = 248
const collapsedWidth = 76
const iconMap = {
  Dashboard: DashboardIcon,
  People: PeopleIcon,
  Settings: SettingsIcon,
  ShoppingCart: ShoppingCartIcon,
  Menu: MenuIcon,
  Business: BusinessIcon,
}

function resolveMenuUrl(menu) {
  const code = String(menu.menuCode || '').toUpperCase()
  const name = String(menu.menuName || '').toLowerCase()
  if (code === 'EMPLOYEE' || code === 'EMPLOYEES' || name === 'employee' || name === 'employees') return '/employees'
  if (code === 'MAIN_TASK' || code === 'MAIN_PROJECT' || name === 'main task' || name === 'main project') return '/main-task'
  if (code === 'MENU_MANAGEMENT' || name === 'menu management') return '/menus'
  if (code === 'COMPANY_SETTINGS' || name === 'company settings') return '/company-settings'
  if (code === 'PERMISSIONS' || name === 'permissions' || name === 'permission management') return '/permissions'
  return menu.menuUrl || '/'
}

function MenuNode({ menu, childrenByParent, collapsed, onNavigate, pathname }) {
  const [open, setOpen] = useState(true)
  const children = childrenByParent[menu._id] || []
  const Icon = iconMap[menu.menuIcon] || DashboardIcon
  const resolvedUrl = resolveMenuUrl(menu)
  const active = !children.length && pathname === resolvedUrl

  return (
    <>
      <Tooltip title={collapsed ? menu.menuName : ''} placement="right">
        <ListItemButton
          onClick={() => children.length ? setOpen((value) => !value) : onNavigate(resolvedUrl)}
          sx={{
            minHeight: 44, mx: 1, mb: 0.5, px: collapsed ? 1.7 : 1.25, borderRadius: 2,
            justifyContent: collapsed ? 'center' : 'initial',
            bgcolor: active ? 'rgba(99,102,241,.16)' : 'transparent',
            color: active ? '#A5B4FC' : 'var(--menu-text)',
            border: active ? '1px solid rgba(165,180,252,.12)' : '1px solid transparent',
            '&:hover': { bgcolor: 'rgba(255,255,255,.09)' },
            transition: 'all .18s ease',
          }}
        >
          <ListItemIcon sx={{ color: 'inherit', minWidth: collapsed ? 0 : 38, justifyContent: 'center' }}>
            <Icon fontSize="small" />
          </ListItemIcon>
          {!collapsed && <ListItemText primary={menu.menuName} primaryTypographyProps={{ fontSize: 13.5, fontWeight: active ? 800 : 650 }} />}
          {!collapsed && children.length > 0 && (open ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />)}
        </ListItemButton>
      </Tooltip>
      {!collapsed && children.length > 0 && (
        <Collapse in={open} timeout="auto">
          <List disablePadding sx={{ ml: 2.5, pl: 1.5, borderLeft: '1px solid rgba(255,255,255,.1)' }}>
            {children.map((child) => (
              <MenuNode key={child._id} menu={child} childrenByParent={childrenByParent}
                collapsed={false} onNavigate={onNavigate} pathname={pathname} />
            ))}
          </List>
        </Collapse>
      )}
    </>
  )
}

export default function AppLayout() {
  const { user, company, logout } = useAuth()
  const { mode, toggleMode } = useAppearance()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('workledger-sidebar') === 'collapsed')
  const [anchorEl, setAnchorEl] = useState(null)
  const [menus, setMenus] = useState([])

  useEffect(() => {
    getMyMenus().then(({ data }) => setMenus(data.data)).catch(() => setMenus([]))
  }, [company?.companyId])

  useEffect(() => {
    localStorage.setItem('workledger-sidebar', collapsed ? 'collapsed' : 'expanded')
  }, [collapsed])

  const roots = menus.filter((menu) => !menu.parentMenuId)
  const childrenByParent = menus.reduce((map, menu) => {
    if (menu.parentMenuId) {
      const parentId = typeof menu.parentMenuId === 'object' ? menu.parentMenuId._id : menu.parentMenuId
      map[parentId] ||= []
      map[parentId].push(menu)
    }
    return map
  }, {})
  const drawerWidth = collapsed ? collapsedWidth : expandedWidth

  const navigateTo = (url) => {
    navigate(url)
    setMobileOpen(false)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'var(--menu-background)', color: 'var(--menu-text)' }}>
      <Box sx={{ height: 72, px: collapsed ? 1 : 2, display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Avatar sx={{ width: 40, height: 40, bgcolor: 'var(--primary-color)', borderRadius: 2.5, fontWeight: 900 }}>
          {company?.companyName?.[0] || 'W'}
        </Avatar>
        {!collapsed && (
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontSize: 14, fontWeight: 850 }}>{company?.companyName || 'Workledger'}</Typography>
            <Typography noWrap sx={{ fontSize: 10.5, opacity: 0.62 }}>{company?.companyId || 'Workspace'}</Typography>
          </Box>
        )}
      </Box>
      <Divider sx={{ mx: 2, borderColor: 'rgba(255,255,255,.08)' }} />
      <Box sx={{ flexGrow: 1, py: 1.5, overflowY: 'auto' }}>
        <List disablePadding>
          {roots.map((menu) => (
            <MenuNode key={menu._id} menu={menu} childrenByParent={childrenByParent}
              collapsed={collapsed} onNavigate={navigateTo} pathname={location.pathname} />
          ))}
        </List>
      </Box>
      <Box sx={{ p: 1.5 }}>
        <Divider sx={{ mb: 1.5, borderColor: 'rgba(255,255,255,.08)' }} />
        <ListItemButton
          onClick={() => navigate('/company-settings')}
          sx={{ borderRadius: 2, px: collapsed ? 1.7 : 1.25, justifyContent: collapsed ? 'center' : 'initial', color: 'var(--menu-text)' }}
        >
          <ListItemIcon sx={{ color: 'inherit', minWidth: collapsed ? 0 : 38, justifyContent: 'center' }}><SettingsIcon fontSize="small" /></ListItemIcon>
          {!collapsed && <ListItemText primary="Settings" primaryTypographyProps={{ fontSize: 13.5, fontWeight: 700 }} />}
        </ListItemButton>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: collapsed ? 0.5 : 1, mt: 0.5, justifyContent: collapsed ? 'center' : 'initial' }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: 'rgba(99,102,241,.85)', fontSize: 14 }}>{user?.name?.[0] || 'U'}</Avatar>
          {!collapsed && (
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography noWrap sx={{ fontSize: 13, fontWeight: 800 }}>{user?.name}</Typography>
              <Typography noWrap sx={{ fontSize: 11, opacity: 0.62 }}>{user?.role}</Typography>
            </Box>
          )}
          {!collapsed && (
            <Tooltip title="Logout"><IconButton size="small" onClick={handleLogout} sx={{ color: 'inherit' }}><LogoutIcon fontSize="small" /></IconButton></Tooltip>
          )}
        </Box>
      </Box>
    </Box>
  )

  const titleMap = {
    '/dashboard': 'Dashboard',
    '/menus': 'Menu Management',
    '/company-settings': 'Company Settings',
    '/profile': 'User Profile',
    '/employees': 'Employee Master',
    '/main-task': 'Main Task',
    '/permissions': 'Permissions',
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'var(--page-background)' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: mode === 'dark' ? 'rgba(17,24,39,.92)' : 'rgba(255,255,255,.88)',
          color: 'text.primary',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid',
          borderColor: mode === 'dark' ? 'rgba(148,163,184,.12)' : '#E8EDF4',
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          transition: 'width .25s ease, margin-left .25s ease',
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, md: 72 } }}>
          <IconButton sx={{ mr: 1, display: { xs: 'inline-flex', md: 'none' } }} onClick={() => { setCollapsed(false); setMobileOpen(true) }}><MenuIcon /></IconButton>
          <Tooltip title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            <IconButton sx={{ mr: 1.5, display: { xs: 'none', md: 'inline-flex' } }} onClick={() => setCollapsed((value) => !value)}>
              {collapsed ? <MenuIcon /> : <MenuOpenIcon />}
            </IconButton>
          </Tooltip>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: { xs: 14, md: 15 }, fontWeight: 800 }}>{titleMap[location.pathname] || 'Workspace'}</Typography>
          </Box>
          <TextField
            size="small"
            placeholder="Search..."
            aria-label="Global search"
            sx={{
              mr: 1, width: { xs: 0, sm: 220, lg: 280 }, display: { xs: 'none', sm: 'block' },
              '& .MuiOutlinedInput-root': { height: 40, bgcolor: mode === 'dark' ? '#0F172A' : '#F8FAFC' },
            }}
            InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 19 }} /> }}
          />
          <Tooltip title="Help"><IconButton sx={{ display: { xs: 'none', sm: 'inline-flex' } }}><HelpIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Notifications">
            <IconButton sx={{ mx: 0.25 }}><Badge color="error" variant="dot"><NotificationsNoneIcon fontSize="small" /></Badge></IconButton>
          </Tooltip>
          <Tooltip title={mode === 'light' ? 'Use dark mode' : 'Use light mode'}>
            <IconButton onClick={toggleMode} sx={{ mr: { xs: 0, sm: 0.5 } }}>
              {mode === 'light' ? <DarkModeIcon fontSize="small" /> : <LightModeIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          <IconButton onClick={(event) => setAnchorEl(event.currentTarget)} sx={{ p: 0.5 }}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: 'var(--primary-color)', fontSize: 14 }}>{user?.name?.[0] || 'U'}</Avatar>
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} sx={{ mt: 1 }}>
            <MenuItem onClick={() => { setAnchorEl(null); navigate('/profile') }}><AccountCircleIcon sx={{ mr: 1, fontSize: 20 }} />Profile</MenuItem>
            <MenuItem onClick={() => { setAnchorEl(null); navigate('/company-settings') }}><SettingsIcon sx={{ mr: 1, fontSize: 20 }} />Settings</MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}><LogoutIcon sx={{ mr: 1, fontSize: 20 }} />Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 }, transition: 'width .25s ease' }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: expandedWidth, border: 0 } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" open
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth, border: 0, transition: 'width .25s ease', overflowX: 'hidden' } }}>
          {drawer}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, sm: 3, lg: 4 }, mt: { xs: 8, md: 9 }, minWidth: 0 }}>
        <Outlet />
      </Box>
    </Box>
  )
}
