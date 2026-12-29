import Company from '../models/Company.js'

export async function generateCompanyId() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const year = new Date().getUTCFullYear()
    const count = await Company.countDocuments({ companyId: new RegExp(`^CMP-${year}-`) })
    const companyId = `CMP-${year}-${String(count + 1).padStart(6, '0')}`
    if (!(await Company.exists({ companyId }))) return companyId
  }
  throw new Error('Unable to generate a unique company ID')
}
