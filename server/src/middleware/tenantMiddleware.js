export function tenantScope(req, res, next) {
  if (!req.auth?.companyId) {
    return res.status(401).json({ success: false, message: 'Tenant context is missing' })
  }
  req.companyId = req.auth.companyId
  return next()
}
