import api from './api'

export const getEmployees = (params) => api.get('/api/employees', { params })
export const getEmployee = (id) => api.get(`/api/employees/${id}`)
export const createEmployee = (payload) => api.post('/api/employees', payload)
export const updateEmployee = (id, payload) => api.put(`/api/employees/${id}`, payload)
export const deleteEmployee = (id) => api.delete(`/api/employees/${id}`)
