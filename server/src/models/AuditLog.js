import mongoose from 'mongoose'

const auditSchema = new mongoose.Schema({
  companyId: { type: String, required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, enum: ['CREATE', 'UPDATE', 'DELETE'], required: true },
  recordType: { type: String, required: true },
  recordId: { type: String, required: true },
  oldData: { type: mongoose.Schema.Types.Mixed, default: null },
  newData: { type: mongoose.Schema.Types.Mixed, default: null },
}, { timestamps: true })

export default mongoose.model('AuditLog', auditSchema)
