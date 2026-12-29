import api from './api'

export const getMenus = (params) => api.get('/api/menus', { params })
export const getMyMenus = () => api.get('/api/menus/my-menus')
export const getMenu = (id) => api.get(`/api/menus/${id}`)
export const createMenu = (payload) => api.post('/api/menus', payload)
export const updateMenu = (id, payload) => api.put(`/api/menus/${id}`, payload)
export const deleteMenu = (id) => api.delete(`/api/menus/${id}`)
