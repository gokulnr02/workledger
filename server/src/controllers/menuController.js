import mongoose from 'mongoose'
import { validationResult } from 'express-validator'
import Menu from '../models/Menu.js'

function validate(req, res) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() })
    return false
  }

  function resolveMenuUrl(menu) {
    const code = String(menu.menuCode || '').toUpper().replace(/[\s-]+/g, '_')
    const name = String(menu.menuName || '').toLowerCase().trim()
    if (code === 'EMPLOYEE' || code === 'EMPLOYEES' || name === 'employee' || name === 'employees') return '/employees'
    if (code === 'MAIN_TASK' || code === 'MAIN_PROJECT' || name === 'main task' || name === 'main project') return '/main-task'
    if (code === 'MENU_MANAGEMENT' || name === 'menu management') return '/menus'
    if (code === 'COMPANY_SETTINGS' || name === 'company settings') return '/company-settings'
    if (code === 'PERMISSIONS' || name === 'permissions' || name === 'permission management') return '/permissions'
    return menu.menuUrl
  }
  return true
}

export async function listMenus(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1)
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100)
  const search = String(req.query.search || '').trim()
  const sortField = ['menuName', 'menuCode', 'displayOrder', 'status'].includes(req.query.sortField)
    ? req.query.sortField
    : 'displayOrder'
  const sortDirection = req.query.sortDirection === 'desc' ? -1 : 1
  const filter = { companyId: req.companyId }
  if (search) filter.$or = [
    { menuName: { $regex: search, $options: 'i' } },
    { menuCode: { $regex: search, $options: 'i' } },
  ]
  const [items, total] = await Promise.all([
    Menu.find(filter).populate('parentMenuId', 'menuName').sort({ [sortField]: sortDirection }).skip((page - 1) * limit).limit(limit),
    Menu.countDocuments(filter),
  ])
  return res.json({ success: true, data: { items, total, page, limit, pages: Math.ceil(total / limit) } })
}

export async function getMenu(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid menu ID' })
  const menu = await Menu.findOne({ _id: req.params.id, companyId: req.companyId })
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' })
  return res.json({ success: true, data: menu })
}

export async function createMenu(req, res) {
  if (!validate(req, res)) return
  try {
    if (req.body.parentMenuId) {
      if (!mongoose.isValidObjectId(req.body.parentMenuId)) return res.status(400).json({ success: false, message: 'Invalid parent menu ID' })
      const parent = await Menu.findOne({ _id: req.body.parentMenuId, companyId: req.companyId })
      if (!parent) return res.status(400).json({ success: false, message: 'Parent menu does not belong to this company' })
    }
    const menu = await Menu.create({ ...req.body, menuUrl: resolveMenuUrl(req.body), companyId: req.companyId, parentMenuId: req.body.parentMenuId || null })
    return res.status(201).json({ success: true, message: 'Menu created successfully', data: menu })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ success: false, message: 'Menu code already exists in this company' })
    throw error
  }
}

export async function updateMenu(req, res) {
  if (!validate(req, res)) return
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid menu ID' })
  const menu = await Menu.findOne({ _id: req.params.id, companyId: req.companyId })
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' })
  if (req.body.parentMenuId) {
    if (!mongoose.isValidObjectId(req.body.parentMenuId)) return res.status(400).json({ success: false, message: 'Invalid parent menu ID' })
    if (req.body.parentMenuId === req.params.id) return res.status(400).json({ success: false, message: 'A menu cannot be its own parent' })
    const parent = await Menu.findOne({ _id: req.body.parentMenuId, companyId: req.companyId })
    if (!parent) return res.status(400).json({ success: false, message: 'Parent menu does not belong to this company' })
    let ancestorId = parent.parentMenuId
    while (ancestorId) {
      if (ancestorId.toString() === req.params.id) {
        return res.status(400).json({ success: false, message: 'This parent selection would create a circular menu hierarchy' })
      }
      const ancestor = await Menu.findOne({ _id: ancestorId, companyId: req.companyId })
      ancestorId = ancestor?.parentMenuId || null
    }
  }
  Object.assign(menu, req.body, { menuUrl: resolveMenuUrl({ ...req.body, menuCode: req.body.menuCode || menu.menuCode, menuName: req.body.menuName || menu.menuName }), companyId: req.companyId, parentMenuId: req.body.parentMenuId || null })
  await menu.save()
  return res.json({ success: true, message: 'Menu updated successfully', data: menu })
}

export async function deleteMenu(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid menu ID' })
  const childCount = await Menu.countDocuments({ parentMenuId: req.params.id, companyId: req.companyId })
  if (childCount) return res.status(409).json({ success: false, message: 'Delete or reassign child menus before deleting this menu' })
  const menu = await Menu.findOneAndDelete({ _id: req.params.id, companyId: req.companyId })
  if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' })
  return res.json({ success: true, message: 'Menu deleted successfully' })
}

export async function myMenus(req, res) {
  const menus = await Menu.find({ companyId: req.companyId, status: 'ACTIVE' }).sort({ displayOrder: 1, menuName: 1 })
  return res.json({ success: true, data: menus })
}
