import mongoose from 'mongoose'

export async function connectDatabase(mongoUri) {
  if (!mongoUri) {
    console.warn('MONGODB_URI is not set; MongoDB connection will be skipped.')
    return
  }

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  })
  console.log('MongoDB connected')
}
