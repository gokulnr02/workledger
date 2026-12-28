import 'dotenv/config'
import app from './app.js'
import { connectDatabase } from './config/db.js'

const port = Number(process.env.PORT) || 5000

async function startServer() {
  await connectDatabase(process.env.MONGODB_URI)

  app.listen(port, () => {
    console.log(`Workledger API running on http://localhost:${port}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start the server:', error)
  process.exit(1)
})
