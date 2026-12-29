import { validationResult } from 'express-validator'
import Company from '../models/Company.js'

export async function getCompany(req, res) {
  const company = await Company.findOne({ companyId: req.companyId })
  if (!company) return res.status(404).json({ success: false, message: 'Company not found' })
  return res.json({ success: true, data: company })
}

export async function updateCompany(req, res) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() })
  const company = await Company.findOne({ companyId: req.companyId })
  if (!company) return res.status(404).json({ success: false, message: 'Company not found' })
  if (typeof req.body.companyName === 'string') company.companyName = req.body.companyName.trim()
  if (req.body.theme) Object.assign(company.theme, req.body.theme)
  await company.save()
  return res.json({ success: true, message: 'Company settings updated successfully', data: company })
}
