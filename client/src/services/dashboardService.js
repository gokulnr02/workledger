import api from './api'

export const getDashboardSummary = () => api.get('/api/dashboard/summary')
export const getRecentTasks = () => api.get('/api/dashboard/recent-tasks')
