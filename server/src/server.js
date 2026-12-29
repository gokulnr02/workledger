import 'dotenv/config'
import app from './app.js'
import { connectDatabase } from './config/db.js'

const port = Number(process.env.PORT) || 5000

async function startServer() {
  try {
    await connectDatabase(process.env.MONGODB_URI)
  } catch (error) {
    console.error('MongoDB connection failed. The API will start, but database operations will fail:', error.message)
  }

  app.listen(port, () => {
    console.log(`Workledger API running on http://localhost:${port}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start the server:', error)
  process.exit(1)
})
