import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { validationResult } from 'express-validator'
import Company from '../models/Company.js'
import User from '../models/User.js'
import { generateCompanyId } from '../utils/generateCompanyId.js'

const defaultTheme = {
  menuBackground: '#1E293B',
  menuText: '#FFFFFF',
  headerBackground: '#FFFFFF',
  headerText: '#111827',
  primaryColor: '#4F46E5',
  secondaryColor: '#10B981',
  pageBackground: '#F8FAFC',
  textColor: '#0F172A',
}

function checkValidation(req, res) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() })
    return false
  }
  return true
}

function createToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), companyId: user.companyId, role: user.role },
    process.env.JWT_SECRET || 'development-only-change-this-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  )
}

function setAuthCookie(res, token) {
  res.cookie('accessToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export async function signup(req, res) {
  if (!checkValidation(req, res)) return
  try {
    const { name, email, mobile, username, password, companyName, theme = {} } = req.body
    const normalizedEmail = email.toLowerCase().trim()
    const normalizedUsername = username.toLowerCase().trim()

    const companyId = await generateCompanyId()
    const existingCompanyUser = await User.findOne({
      companyId,
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    })
    if (existingCompanyUser) {
      return res.status(409).json({ success: false, message: 'Email or username already exists' })
    }

    const company = await Company.create({
      companyId,
      companyName: companyName.trim(),
      theme: { ...defaultTheme, ...theme },
      status: 'ACTIVE',
    })
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({
      companyId,
      name: name.trim(),
      email: normalizedEmail,
      mobile: mobile.trim(),
      username: normalizedUsername,
      password: passwordHash,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
    })
    const token = createToken(user)
    setAuthCookie(res, token)
    return res.status(201).json({
      success: true,
      message: 'Company registered successfully',
      data: {
        company: { companyId: company.companyId, companyName: company.companyName },
        user: { name: user.name, email: user.email, mobile: user.mobile, username: user.username, role: user.role },
        theme: company.theme,
        token,
      },
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email or username already exists' })
    }
    console.error(error)
    return res.status(500).json({ success: false, message: 'Unable to register company' })
  }
}

export async function login(req, res) {
  if (!checkValidation(req, res)) return
  try {
    const identifier = req.body.identifier.trim().toLowerCase()
    const candidates = await User.find({
      status: 'ACTIVE',
      $or: [{ email: identifier }, { username: identifier }],
    }).select('+password')
    const matches = []
    for (const candidate of candidates) {
      if (await bcrypt.compare(req.body.password, candidate.password)) matches.push(candidate)
    }
    if (matches.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid username/email or password' })
    }
    if (matches.length > 1) {
      return res.status(409).json({ success: false, message: 'Multiple companies match these credentials. Please log in with a company-specific identifier.' })
    }
    const user = matches[0]
    const company = await Company.findOne({ companyId: user.companyId, status: 'ACTIVE' })
    if (!company) return res.status(403).json({ success: false, message: 'Company is inactive or unavailable' })

    const token = createToken(user)
    setAuthCookie(res, token)
    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: { id: user._id, name: user.name, email: user.email, mobile: user.mobile, username: user.username, role: user.role },
        company: { companyId: company.companyId, companyName: company.companyName, status: company.status },
        theme: company.theme,
        token,
      },
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ success: false, message: 'Unable to login' })
  }
}

export function logout(_req, res) {
  res.clearCookie('accessToken')
  return res.json({ success: true, message: 'Logged out successfully' })
}

export async function me(req, res) {
  const company = await Company.findOne({ companyId: req.companyId })
  return res.json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        mobile: req.user.mobile,
        username: req.user.username,
        role: req.user.role,
      },
      company: company ? { companyId: company.companyId, companyName: company.companyName, status: company.status } : null,
      theme: company?.theme || defaultTheme,
    },
  })
}
