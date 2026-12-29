import { validationResult } from 'express-validator'
import MainTask from '../models/MainTask.js'
import Employee from '../models/Employee.js'
import { generateSequentialId } from '../utils/sequentialId.js'
import { writeAudit } from '../utils/audit.js'

function validate(req, res) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() })
  return null
}

function taskFilter(req) {
  const filter = { companyId: req.companyId, isDeleted: false }
  if (['SQUARE_FEET', 'FIXED_RENT', 'DAILY_RENT'].includes(req.query.taskType)) filter.taskType = req.query.taskType
  if (['ACTIVE', 'COMPLETED', 'CANCELLED'].includes(req.query.status)) filter.status = req.query.status
  if (req.query.search) {
    const search = String(req.query.search).trim()
    filter.$or = [
      { taskId: { $regex: search, $options: 'i' } },
      { customerName: { $regex: search, $options: 'i' } },
      { place: { $regex: search, $options: 'i' } },
      { customerPhone: { $regex: search, $options: 'i' } },
    ]
  }
  if (req.query.from || req.query.to) {
    filter.createdAt = {}
    if (req.query.from) filter.createdAt.$gte = new Date(req.query.from)
    if (req.query.to) {
      const to = new Date(req.query.to)
      to.setHours(23, 59, 59, 999)
      filter.createdAt.$lte = to
    }
  }
  return filter
}

export async function listTasks(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1)
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100)
  const filter = taskFilter(req)
  const [items, total] = await Promise.all([
    MainTask.find(filter).populate('createdBy', 'name username').populate('updatedBy', 'name username').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    MainTask.countDocuments(filter),
  ])
  return res.json({ success: true, data: { items, total, page, limit, pages: Math.ceil(total / limit) } })
}

export async function getTask(req, res) {
  const task = await MainTask.findOne({ _id: req.params.id, companyId: req.companyId, isDeleted: false })
    .populate('createdBy', 'name username').populate('updatedBy', 'name username')
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' })
  return res.json({ success: true, data: task })
}

async function employeeSnapshots(req) {
  if (!req.body.employees?.length) return []
  const ids = req.body.employees.map((item) => typeof item === 'object' ? item.employeeId : item)
  const employees = await Employee.find({ _id: { $in: ids }, companyId: req.companyId, status: 'ACTIVE', isDeleted: false })
  return employees.map((employee) => ({
    employeeId: employee._id,
    employeeName: employee.employeeName,
    employeeCode: employee.employeeId,
  }))
}

export async function createTask(req, res) {
  const validationError = validate(req, res)
  if (validationError) return validationError
  const count = await MainTask.countDocuments({ companyId: req.companyId })
  let taskId = generateSequentialId('TASK', count + 1)
  let sequence = count + 1
  while (await MainTask.exists({ companyId: req.companyId, taskId })) {
    sequence += 1
    taskId = generateSequentialId('TASK', sequence)
  }
  if (typeof req.body.vehicles === 'string') {
    try { req.body.vehicles = JSON.parse(req.body.vehicles) } catch { req.body.vehicles = [] }
  }
  if (typeof req.body.employees === 'string') {
    try { req.body.employees = JSON.parse(req.body.employees) } catch { req.body.employees = [] }
  }
  const employees = req.body.taskType === 'DAILY_RENT' ? await employeeSnapshots(req) : []
  if (req.body.taskType === 'DAILY_RENT' && (!employees.length || !req.body.vehicles?.length)) {
    return res.status(400).json({ success: false, message: 'Daily rent requires active employees and at least one vehicle' })
  }
  try {
    const task = await MainTask.create({
      ...req.body,
      companyId: req.companyId,
      taskId,
      employees,
      photo: req.file ? `/uploads/${req.file.filename}` : (req.body.photo || ''),
      createdBy: req.user._id,
      updatedBy: req.user._id,
    })
    await writeAudit({ companyId: req.companyId, userId: req.user._id, action: 'CREATE', recordType: 'MAIN_TASK', recordId: task.taskId, newData: task.toObject() })
    return res.status(201).json({ success: true, message: 'Task created successfully', data: task })
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ success: false, message: error.message })
    throw error
  }
}

export async function updateTask(req, res) {
  const validationError = validate(req, res)
  if (validationError) return validationError
  const task = await MainTask.findOne({ _id: req.params.id, companyId: req.companyId, isDeleted: false })
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' })
  const oldData = task.toObject()
  if (typeof req.body.vehicles === 'string') {
    try { req.body.vehicles = JSON.parse(req.body.vehicles) } catch { req.body.vehicles = [] }
  }
  if (typeof req.body.employees === 'string') {
    try { req.body.employees = JSON.parse(req.body.employees) } catch { req.body.employees = [] }
  }
  const employees = req.body.taskType === 'DAILY_RENT' ? await employeeSnapshots(req) : []
  if (req.body.taskType === 'DAILY_RENT' && (!employees.length || !req.body.vehicles?.length)) {
    return res.status(400).json({ success: false, message: 'Daily rent requires active employees and at least one vehicle' })
  }
  Object.assign(task, req.body, {
    companyId: req.companyId,
    employees,
    photo: req.file ? `/uploads/${req.file.filename}` : (req.body.photo ?? task.photo),
    updatedBy: req.user._id,
  })
  await task.save()
  await writeAudit({ companyId: req.companyId, userId: req.user._id, action: 'UPDATE', recordType: 'MAIN_TASK', recordId: task.taskId, oldData, newData: task.toObject() })
  return res.json({ success: true, message: 'Task updated successfully', data: task })
}

export async function deleteTask(req, res) {
  const task = await MainTask.findOne({ _id: req.params.id, companyId: req.companyId, isDeleted: false })
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' })
  const oldData = task.toObject()
  task.isDeleted = true
  task.status = 'CANCELLED'
  task.updatedBy = req.user._id
  await task.save()
  await writeAudit({ companyId: req.companyId, userId: req.user._id, action: 'DELETE', recordType: 'MAIN_TASK', recordId: task.taskId, oldData, newData: task.toObject() })
  return res.json({ success: true, message: 'Task deleted successfully' })
}
