import { Router } from 'express'
import { body } from 'express-validator'
import { authenticate } from '../middleware/authMiddleware.js'
import { tenantScope } from '../middleware/tenantMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import Permission from '../models/Permission.js'

const router = Router()
router.use(authenticate, tenantScope, requireRole('SUPER_ADMIN'))

router.get('/', async (req, res) => {
  const assignments = await Permission.find({ companyId: req.companyId }).populate('userId', 'name username role')
  return res.json({ success: true, data: assignments })
})

router.put('/', [
  body('role').optional().isIn(['ADMIN', 'USER']),
  body('userId').optional().isMongoId(),
  body('permissions').isArray(),
], async (req, res) => {
  const { role, userId, permissions } = req.body
  if (!role && !userId) return res.status(400).json({ success: false, message: 'Role or userId is required' })
  const filter = userId ? { companyId: req.companyId, userId } : { companyId: req.companyId, role }
  const assignment = await Permission.findOneAndUpdate(
    filter,
    { companyId: req.companyId, role: userId ? undefined : role, userId: userId || null, permissions },
    { upsert: true, new: true, runValidators: true },
  )
  return res.json({ success: true, message: 'Permissions saved successfully', data: assignment })
})

export default router
