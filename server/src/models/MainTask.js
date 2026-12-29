import mongoose from 'mongoose'

const vehicleSchema = new mongoose.Schema({
  vehicleType: { type: String, trim: true, maxlength: 100, required: true },
  vehicleNumber: { type: String, trim: true, maxlength: 50, required: true },
  vehicleCount: { type: Number, min: 1, required: true },
}, { _id: false })

const employeeSnapshotSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String, required: true, trim: true },
  employeeCode: { type: String, trim: true },
}, { _id: false })

const taskSchema = new mongoose.Schema({
  companyId: { type: String, required: true, index: true },
  taskId: { type: String, required: true },
  taskType: { type: String, enum: ['SQUARE_FEET', 'FIXED_RENT', 'DAILY_RENT'], required: true, index: true },
  customerName: { type: String, required: true, trim: true, maxlength: 120 },
  place: { type: String, required: true, trim: true, maxlength: 200 },
  customerPhone: { type: String, required: true, trim: true, maxlength: 20 },
  photo: { type: String, default: '' },
  description: { type: String, trim: true, maxlength: 3000, default: '' },
  squareFeet: { type: Number, min: 0.01 },
  amount: { type: Number, min: 0 },
  vehicles: { type: [vehicleSchema], default: [] },
  employees: { type: [employeeSnapshotSchema], default: [] },
  status: { type: String, enum: ['ACTIVE', 'COMPLETED', 'CANCELLED'], default: 'ACTIVE', index: true },
  isDeleted: { type: Boolean, default: false, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

taskSchema.index({ companyId: 1, taskId: 1 }, { unique: true })
taskSchema.index({ companyId: 1, taskType: 1, status: 1, createdAt: -1 })
taskSchema.index({ companyId: 1, customerName: 'text', place: 'text', customerPhone: 'text' })

taskSchema.pre('validate', function validateTask() {
  if (this.taskType === 'SQUARE_FEET' && (this.squareFeet == null || this.amount == null)) {
    this.invalidate('squareFeet', 'Square feet and amount are required')
  }
  if (this.taskType === 'DAILY_RENT' && (!this.vehicles?.length || !this.employees?.length)) {
    this.invalidate('vehicles', 'Daily rent requires at least one vehicle and employee')
  }
})

export default mongoose.model('MainTask', taskSchema)
