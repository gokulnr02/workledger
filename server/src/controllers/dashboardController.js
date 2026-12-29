import MainTask from '../models/MainTask.js'
import Employee from '../models/Employee.js'

export async function summary(_req, res) {
  const companyId = _req.companyId
  const [squareFeet, fixedRent, dailyRent, employees] = await Promise.all([
    MainTask.countDocuments({ companyId, taskType: 'SQUARE_FEET', isDeleted: false }),
    MainTask.countDocuments({ companyId, taskType: 'FIXED_RENT', isDeleted: false }),
    MainTask.countDocuments({ companyId, taskType: 'DAILY_RENT', isDeleted: false }),
    Employee.countDocuments({ companyId, status: 'ACTIVE', isDeleted: false }),
  ])
  return res.json({ success: true, data: { squareFeet, fixedRent, dailyRent, employees } })
}

export async function recentTasks(req, res) {
  const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 20)
  const items = await MainTask.find({ companyId: req.companyId, isDeleted: false })
    .sort({ createdAt: -1 }).limit(limit)
    .populate('createdBy', 'name username')
  return res.json({ success: true, data: items })
}
