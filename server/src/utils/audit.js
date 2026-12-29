import AuditLog from '../models/AuditLog.js'

export async function writeAudit({ companyId, userId, action, recordType, recordId, oldData, newData }) {
  await AuditLog.create({ companyId, userId, action, recordType, recordId, oldData, newData })
}
