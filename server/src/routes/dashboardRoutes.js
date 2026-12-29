import { Router } from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { tenantScope } from '../middleware/tenantMiddleware.js'
import { requirePermission } from '../middleware/permissionMiddleware.js'
import { recentTasks, summary } from '../controllers/dashboardController.js'

const router = Router()
router.use(authenticate, tenantScope)
router.get('/summary', requirePermission('MAIN_TASK', 'canView'), summary)
router.get('/recent-tasks', requirePermission('MAIN_TASK', 'canView'), recentTasks)
export default router
