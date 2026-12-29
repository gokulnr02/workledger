import api from './api'

export const getMainTasks = (params) => api.get('/api/main-tasks', { params })
export const getMainTask = (id) => api.get(`/api/main-tasks/${id}`)
export const createMainTask = (payload) => api.post('/api/main-tasks', payload)
export const updateMainTask = (id, payload) => api.put(`/api/main-tasks/${id}`, payload)
export const deleteMainTask = (id) => api.delete(`/api/main-tasks/${id}`)
