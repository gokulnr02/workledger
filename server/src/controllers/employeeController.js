import { validationResult } from 'express-validator'
import Employee from '../models/Employee.js'
import { generateSequentialId } from '../utils/sequentialId.js'
import { writeAudit } from '../utils/audit.js'

function validate(req, res) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() })
  return null
}

export async function listEmployees(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1)
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 100)
  const search = String(req.query.search || '').trim()
  const status = req.query.status
  const filter = { companyId: req.companyId, isDeleted: false }
  if (search) filter.$or = [
    { employeeName: { $regex: search, $options: 'i' } },
    { employeeId: { $regex: search, $options: 'i' } },
    { mobileNumber: { $regex: search, $options: 'i' } },
  ]
  if (['ACTIVE', 'INACTIVE'].includes(status)) filter.status = status
  const [items, total] = await Promise.all([
    Employee.find(filter).sort({ employeeName: 1 }).skip((page - 1) * limit).limit(limit),
    Employee.countDocuments(filter),
  ])
  return res.json({ success: true, data: { items, total, page, limit, pages: Math.ceil(total / limit) } })
}

export async function getEmployee(req, res) {
  const employee = await Employee.findOne({ _id: req.params.id, companyId: req.companyId, isDeleted: false })
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' })
  return res.json({ success: true, data: employee })
}

export async function createEmployee(req, res) {
  const validationError = validate(req, res)
  if (validationError) return validationError
  try {
    const count = await Employee.countDocuments({ companyId: req.companyId })
    let employeeId = generateSequentialId('EMP', count + 1)
    let sequence = count + 1
    while (await Employee.exists({ companyId: req.companyId, employeeId })) {
      sequence += 1
      employeeId = generateSequentialId('EMP', sequence)
    }
    const duplicate = await Employee.findOne({ companyId: req.companyId, mobileNumber: req.body.mobileNumber, isDeleted: false })
    if (duplicate) return res.status(409).json({ success: false, message: 'Mobile number already exists for this company' })
    const employee = await Employee.create({
      companyId: req.companyId,
      employeeId,
      employeeName: req.body.employeeName.trim(),
      mobileNumber: req.body.mobileNumber.trim(),
      status: req.body.status || 'ACTIVE',
      createdBy: req.user._id,
      updatedBy: req.user._id,
    })
    await writeAudit({ companyId: req.companyId, userId: req.user._id, action: 'CREATE', recordType: 'EMPLOYEE', recordId: employee.employeeId, newData: employee.toObject() })
    return res.status(201).json({ success: true, message: 'Employee created successfully', data: employee })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ success: false, message: 'Employee ID or mobile number already exists' })
    throw error
  }
}

export async function updateEmployee(req, res) {
  const validationError = validate(req, res)
  if (validationError) return validationError
  const employee = await Employee.findOne({ _id: req.params.id, companyId: req.companyId, isDeleted: false })
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' })
  const duplicate = await Employee.findOne({
    companyId: req.companyId,
    mobileNumber: req.body.mobileNumber,
    isDeleted: false,
    _id: { $ne: employee._id },
  })
  if (duplicate) return res.status(409).json({ success: false, message: 'Mobile number already exists for this company' })
  const oldData = employee.toObject()
  employee.employeeName = req.body.employeeName.trim()
  employee.mobileNumber = req.body.mobileNumber.trim()
  if (req.body.status) employee.status = req.body.status
  employee.updatedBy = req.user._id
  await employee.save()
  await writeAudit({ companyId: req.companyId, userId: req.user._id, action: 'UPDATE', recordType: 'EMPLOYEE', recordId: employee.employeeId, oldData, newData: employee.toObject() })
  return res.json({ success: true, message: 'Employee updated successfully', data: employee })
}

export async function deleteEmployee(req, res) {
  const employee = await Employee.findOne({ _id: req.params.id, companyId: req.companyId, isDeleted: false })
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' })
  const oldData = employee.toObject()
  employee.isDeleted = true
  employee.status = 'INACTIVE'
  employee.updatedBy = req.user._id
  await employee.save()
  await writeAudit({ companyId: req.companyId, userId: req.user._id, action: 'DELETE', recordType: 'EMPLOYEE', recordId: employee.employeeId, oldData, newData: employee.toObject() })
  return res.json({ success: true, message: 'Employee deleted successfully' })
}
