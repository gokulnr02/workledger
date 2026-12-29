import { Navigate, Route, Routes } from 'react-router-dom'
import { CircularProgress, Box } from '@mui/material'
import { useAuth } from '../context/AuthContext'
import AppLayout from '../components/Layout/AppLayout'
import Login from '../pages/Login'
import Signup from '../pages/Signup'
import Dashboard from '../pages/Dashboard'
import MenuManagement from '../pages/MenuManagement'
import CompanySettings from '../pages/CompanySettings'
import Profile from '../pages/Profile'
import Employees from '../pages/Employees'
import MainTasks from '../pages/MainTasks'
import PermissionManagement from '../pages/PermissionManagement'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>
  return user ? children : <Navigate to="/login" replace />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/menus" element={<MenuManagement />} />
        <Route path="/company-settings" element={<CompanySettings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/main-task" element={<MainTasks />} />
        <Route path="/main-task/:taskType" element={<MainTasks />} />
        <Route path="/permissions" element={<PermissionManagement />} />
        <Route path="/orders" element={<Dashboard />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
