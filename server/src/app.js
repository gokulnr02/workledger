import cors from 'cors'
import express from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import authRoutes from './routes/authRoutes.js'
import menuRoutes from './routes/menuRoutes.js'
import companyRoutes from './routes/companyRoutes.js'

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

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'workledger-api',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/menus', menuRoutes)
app.use('/api/company', companyRoutes)

app.use((_request, response) => {
  response.status(404).json({ message: 'Route not found' })
})

export default app
