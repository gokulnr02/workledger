import fs from 'node:fs'
import path from 'node:path'
import { Router } from 'express'
import multer from 'multer'
import { body } from 'express-validator'
import { authenticate } from '../middleware/authMiddleware.js'
import { tenantScope } from '../middleware/tenantMiddleware.js'
import { requirePermission } from '../middleware/permissionMiddleware.js'
import { createTask, deleteTask, getTask, listTasks, updateTask } from '../controllers/mainTaskController.js'

const uploadDirectory = path.resolve('uploads')
fs.mkdirSync(uploadDirectory, { recursive: true })
const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase()
    callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`)
  },
})
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) callback(null, true)
    else callback(new Error('Only JPG, JPEG, PNG and WEBP images are allowed'))
  },
})

const router = Router()
const validation = [
  body('taskType').isIn(['SQUARE_FEET', 'FIXED_RENT', 'DAILY_RENT']),
  body('customerName').trim().notEmpty().isLength({ max: 120 }),
  body('place').trim().notEmpty().isLength({ max: 200 }),
  body('customerPhone').trim().matches(/^[0-9+\-()\s]{7,20}$/),
  body('description').optional().trim().isLength({ max: 3000 }),
  body('squareFeet').optional({ nullable: true }).isFloat({ min: 0.01 }),
  body('amount').optional({ nullable: true }).isFloat({ min: 0 }),
  body('status').optional().isIn(['ACTIVE', 'COMPLETED', 'CANCELLED']),
]

router.use(authenticate, tenantScope)
router.get('/', requirePermission('MAIN_TASK', 'canView'), listTasks)
router.post('/', requirePermission('MAIN_TASK', 'canAdd'), upload.single('photo'), validation, createTask)
router.get('/:id', requirePermission('MAIN_TASK', 'canView'), getTask)
router.put('/:id', requirePermission('MAIN_TASK', 'canEdit'), upload.single('photo'), validation, updateTask)
router.delete('/:id', requirePermission('MAIN_TASK', 'canDelete'), deleteTask)

export default router
