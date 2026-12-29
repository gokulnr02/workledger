import mongoose from 'mongoose'

const employeeSchema = new mongoose.Schema({
  companyId: { type: String, required: true, index: true },
  employeeId: { type: String, required: true },
  employeeName: { type: String, required: true, trim: true, maxlength: 120 },
  mobileNumber: { type: String, required: true, trim: true, maxlength: 20 },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', index: true },
  isDeleted: { type: Boolean, default: false, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

employeeSchema.index({ companyId: 1, employeeId: 1 }, { unique: true })
employeeSchema.index({ companyId: 1, mobileNumber: 1, isDeleted: 1 })
employeeSchema.index({ companyId: 1, employeeName: 'text', mobileNumber: 'text' })

export default mongoose.model('Employee', employeeSchema)
