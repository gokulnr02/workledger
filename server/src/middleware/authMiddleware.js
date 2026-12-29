import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.accessToken ||
      (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null)
    if (!token) return res.status(401).json({ success: false, message: 'Authentication required' })

    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findOne({ _id: payload.userId, companyId: payload.companyId, status: 'ACTIVE' })
    if (!user) return res.status(401).json({ success: false, message: 'Invalid or inactive user session' })

    req.user = user
    req.auth = payload
    return next()
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session' })
  }
}
