import { Router } from 'express'
import { body } from 'express-validator'
import { authenticate } from '../middleware/authMiddleware.js'
import { tenantScope } from '../middleware/tenantMiddleware.js'
import { requirePermission } from '../middleware/permissionMiddleware.js'
import { createEmployee, deleteEmployee, getEmployee, listEmployees, updateEmployee } from '../controllers/employeeController.js'

const router = Router()
const validation = [
  body('employeeName').trim().notEmpty().isLength({ min: 1, max: 120 }),
  body('mobileNumber').trim().matches(/^[0-9+\-()\s]{7,20}$/),
  body('status').optional().isIn(['ACTIVE', 'INACTIVE']),
]
router.use(authenticate, tenantScope)
router.get('/', requirePermission('EMPLOYEE', 'canView'), listEmployees)
router.post('/', requirePermission('EMPLOYEE', 'canAdd'), validation, createEmployee)
router.get('/:id', requirePermission('EMPLOYEE', 'canView'), getEmployee)
router.put('/:id', requirePermission('EMPLOYEE', 'canEdit'), validation, updateEmployee)
router.delete('/:id', requirePermission('EMPLOYEE', 'canDelete'), deleteEmployee)
export default router
