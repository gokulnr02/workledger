import { Router } from 'express'
import { body } from 'express-validator'
import { rateLimit } from 'express-rate-limit'
import { login, logout, me, signup } from '../controllers/authController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { tenantScope } from '../middleware/tenantMiddleware.js'

const router = Router()
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false })
const color = (field) => body(field).optional().matches(/^#[0-9A-F]{6}$/i).withMessage(`${field} must be a hex color`)

router.post('/signup', authLimiter, [
  body('name').trim().notEmpty().isLength({ max: 100 }),
  body('email').trim().isEmail().normalizeEmail(),
  body('mobile').trim().matches(/^[0-9+\-()\s]{7,20}$/),
  body('username').trim().isLength({ min: 3, max: 100 }).matches(/^[a-zA-Z0-9._-]+$/),
  body('password').isLength({ min: 8, max: 128 }),
  body('companyName').trim().notEmpty().isLength({ max: 150 }),
  color('theme.menuBackground'), color('theme.menuText'), color('theme.headerBackground'),
  color('theme.headerText'), color('theme.primaryColor'), color('theme.secondaryColor'),
  color('theme.pageBackground'), color('theme.textColor'),
], signup)

router.post('/login', authLimiter, [
  body('identifier').trim().notEmpty().isLength({ max: 254 }),
  body('password').notEmpty().isLength({ max: 128 }),
], login)
router.post('/logout', logout)
router.get('/me', authenticate, tenantScope, me)

export default router
