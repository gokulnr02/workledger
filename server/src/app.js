import cors from 'cors'
import express from 'express'

const app = express()

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  }),
)
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'workledger-api',
  })
})

app.use((_request, response) => {
  response.status(404).json({ message: 'Route not found' })
})

export default app
