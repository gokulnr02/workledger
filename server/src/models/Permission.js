import mongoose from 'mongoose'

const permissionSchema = new mongoose.Schema({
  companyId: { type: String, required: true, index: true },
  role: { type: String, enum: ['SUPER_ADMIN', 'ADMIN', 'USER'] },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  permissions: [{
    menuCode: { type: String, required: true, uppercase: true },
    canView: { type: Boolean, default: false },
    canAdd: { type: Boolean, default: false },
    canEdit: { type: Boolean, default: false },
    canDelete: { type: Boolean, default: false },
  }],
}, { timestamps: true })

permissionSchema.index({ companyId: 1, userId: 1 }, { unique: true, sparse: true })
permissionSchema.index({ companyId: 1, role: 1 }, { unique: true, sparse: true })

export default mongoose.model('Permission', permissionSchema)
