import cors from 'cors'
import express from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import authRoutes from './routes/authRoutes.js'
import menuRoutes from './routes/menuRoutes.js'
import companyRoutes from './routes/companyRoutes.js'
import employeeRoutes from './routes/employeeRoutes.js'
import mainTaskRoutes from './routes/mainTaskRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import permissionRoutes from './routes/permissionRoutes.js'

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())
app.use('/uploads', express.static('uploads'))

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'workledger-api',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/menus', menuRoutes)
app.use('/api/company', companyRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/main-tasks', mainTaskRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/permissions', permissionRoutes)

app.use((_request, response) => {
  response.status(404).json({ message: 'Route not found' })
})

export default app
