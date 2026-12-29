import { Router } from 'express'
import { body } from 'express-validator'
import { authenticate } from '../middleware/authMiddleware.js'
import { tenantScope } from '../middleware/tenantMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { createMenu, deleteMenu, getMenu, listMenus, myMenus, updateMenu } from '../controllers/menuController.js'

const router = Router()
const menuValidation = [
  body('menuName').trim().notEmpty().isLength({ max: 100 }),
  body('menuCode').trim().notEmpty().isLength({ max: 50 }).matches(/^[A-Z0-9_-]+$/i),
  body('menuDescription').optional().trim().isLength({ max: 500 }),
  body('menuIcon').optional().trim().isLength({ max: 100 }),
  body('menuUrl').trim().notEmpty().isLength({ max: 300 }).matches(/^\/[^\s]*$/),
  body('parentMenuId').optional({ nullable: true }).isString(),
  body('displayOrder').optional().isInt({ min: 0 }),
  body('status').optional().isIn(['ACTIVE', 'INACTIVE']),
]

router.use(authenticate, tenantScope)
router.get('/my-menus', myMenus)
router.get('/', requireRole('SUPER_ADMIN', 'ADMIN', 'USER'), listMenus)
router.post('/', requireRole('SUPER_ADMIN'), menuValidation, createMenu)
router.get('/:id', requireRole('SUPER_ADMIN', 'ADMIN', 'USER'), getMenu)
router.put('/:id', requireRole('SUPER_ADMIN'), menuValidation, updateMenu)
router.delete('/:id', requireRole('SUPER_ADMIN'), deleteMenu)

export default router
