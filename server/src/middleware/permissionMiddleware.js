import Permission from '../models/Permission.js'

export function requirePermission(menuCode, action) {
  return async (req, res, next) => {
    if (req.user.role === 'SUPER_ADMIN') return next()
    try {
      const companyId = req.companyId
      let assignment = await Permission.findOne({ companyId, userId: req.user._id })
      if (!assignment) assignment = await Permission.findOne({ companyId, role: req.user.role })
      const aliases = menuCode === 'EMPLOYEE' ? ['EMPLOYEE', 'EMPLOYEES'] : [menuCode]
      const permission = assignment?.permissions?.find((item) => aliases.includes(item.menuCode))
      if (!permission?.[action]) {
        return res.status(403).json({ success: false, message: 'You do not have permission for this operation' })
      }
      return next()
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Unable to verify permissions' })
    }
  }
}
