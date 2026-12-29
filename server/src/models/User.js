import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  companyId: { type: String, required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  mobile: { type: String, required: true, trim: true, maxlength: 20 },
  username: { type: String, required: true, trim: true, lowercase: true, maxlength: 100 },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['SUPER_ADMIN', 'ADMIN', 'USER'], default: 'SUPER_ADMIN', index: true },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', index: true },
}, { timestamps: true })

userSchema.index({ companyId: 1, email: 1 }, { unique: true })
userSchema.index({ companyId: 1, username: 1 }, { unique: true })

export default mongoose.model('User', userSchema)
