import { Router } from 'express'
import { body } from 'express-validator'
import { authenticate } from '../middleware/authMiddleware.js'
import { tenantScope } from '../middleware/tenantMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { getCompany, updateCompany } from '../controllers/companyController.js'

const router = Router()
const color = (field) => body(field).optional().matches(/^#[0-9A-F]{6}$/i)

router.use(authenticate, tenantScope)
router.get('/', getCompany)
router.put('/', requireRole('SUPER_ADMIN'), [
  body('companyName').optional().trim().notEmpty().isLength({ max: 150 }),
  color('theme.menuBackground'), color('theme.menuText'), color('theme.headerBackground'),
  color('theme.headerText'), color('theme.primaryColor'), color('theme.secondaryColor'),
  color('theme.pageBackground'), color('theme.textColor'),
], updateCompany)

export default router
