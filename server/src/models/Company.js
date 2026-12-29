import mongoose from 'mongoose'

const themeSchema = new mongoose.Schema({
  menuBackground: { type: String, required: true, default: '#1E293B' },
  menuText: { type: String, required: true, default: '#FFFFFF' },
  headerBackground: { type: String, required: true, default: '#FFFFFF' },
  headerText: { type: String, required: true, default: '#111827' },
  primaryColor: { type: String, required: true, default: '#4F46E5' },
  secondaryColor: { type: String, required: true, default: '#10B981' },
  pageBackground: { type: String, required: true, default: '#F8FAFC' },
  textColor: { type: String, required: true, default: '#0F172A' },
}, { _id: false })

const companySchema = new mongoose.Schema({
  companyId: { type: String, required: true, unique: true, index: true },
  companyName: { type: String, required: true, trim: true, maxlength: 150 },
  theme: { type: themeSchema, default: () => ({}) },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', index: true },
}, { timestamps: true })

export default mongoose.model('Company', companySchema)
