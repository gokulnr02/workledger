import mongoose from 'mongoose'

const menuSchema = new mongoose.Schema({
  companyId: { type: String, required: true, index: true },
  menuName: { type: String, required: true, trim: true, maxlength: 100 },
  menuCode: { type: String, required: true, trim: true, uppercase: true, maxlength: 50 },
  menuDescription: { type: String, trim: true, maxlength: 500, default: '' },
  menuIcon: { type: String, trim: true, maxlength: 100, default: 'Dashboard' },
  menuUrl: { type: String, required: true, trim: true, maxlength: 300 },
  parentMenuId: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', default: null },
  displayOrder: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', index: true },
}, { timestamps: true })

menuSchema.index({ companyId: 1, menuCode: 1 }, { unique: true })
menuSchema.index({ companyId: 1, menuUrl: 1 })

export default mongoose.model('Menu', menuSchema)
