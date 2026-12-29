import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import Company from './models/Company.js'
import User from './models/User.js'
import Menu from './models/Menu.js'
import Employee from './models/Employee.js'
import Permission from './models/Permission.js'

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  await Promise.all([Menu.deleteMany({}), User.deleteMany({}), Company.deleteMany({}), Employee.deleteMany({}), Permission.deleteMany({})])

  const companies = [
    {
      companyId: 'CMP-2026-000001',
      companyName: 'Northstar Technologies',
      theme: {
        menuBackground: '#172554', menuText: '#FFFFFF', headerBackground: '#FFFFFF', headerText: '#172554',
        primaryColor: '#2563EB', secondaryColor: '#14B8A6', pageBackground: '#F8FAFC', textColor: '#0F172A',
      },
      status: 'ACTIVE',
    },
    {
      companyId: 'CMP-2026-000002',
      companyName: 'Greenleaf Industries',
      theme: {
        menuBackground: '#14532D', menuText: '#FFFFFF', headerBackground: '#FFFFFF', headerText: '#14532D',
        primaryColor: '#16A34A', secondaryColor: '#84CC16', pageBackground: '#F7FEE7', textColor: '#1A2E05',
      },
      status: 'ACTIVE',
    },
  ]
  await Company.insertMany(companies)
  const password = await bcrypt.hash('Password123!', 12)
  await User.insertMany([
    { companyId: companies[0].companyId, name: 'Alex Admin', email: 'alex@northstar.test', mobile: '9876543210', username: 'northstar.admin', password, role: 'SUPER_ADMIN', status: 'ACTIVE' },
    { companyId: companies[1].companyId, name: 'Jordan Admin', email: 'jordan@greenleaf.test', mobile: '9876543211', username: 'greenleaf.admin', password, role: 'SUPER_ADMIN', status: 'ACTIVE' },
  ])
  const northstarUser = await User.findOne({ companyId: companies[0].companyId })
  await Employee.insertMany([
    { companyId: companies[0].companyId, employeeId: 'EMP-000001', employeeName: 'Ravi Kumar', mobileNumber: '9000010001', status: 'ACTIVE', createdBy: northstarUser._id, updatedBy: northstarUser._id },
    { companyId: companies[0].companyId, employeeId: 'EMP-000002', employeeName: 'Priya Sharma', mobileNumber: '9000010002', status: 'ACTIVE', createdBy: northstarUser._id, updatedBy: northstarUser._id },
  ])
  await Permission.insertMany([
    {
      companyId: companies[0].companyId,
      role: 'ADMIN',
      permissions: [
        { menuCode: 'EMPLOYEE', canView: true, canAdd: true, canEdit: true, canDelete: true },
        { menuCode: 'MAIN_TASK', canView: true, canAdd: true, canEdit: true, canDelete: true },
        { menuCode: 'SQUARE_FEET', canView: true, canAdd: true, canEdit: true, canDelete: true },
        { menuCode: 'FIXED_RENT', canView: true, canAdd: true, canEdit: true, canDelete: true },
        { menuCode: 'DAILY_RENT', canView: true, canAdd: true, canEdit: true, canDelete: true },
      ],
    },
    {
      companyId: companies[0].companyId,
      role: 'USER',
      permissions: [
        { menuCode: 'EMPLOYEE', canView: true, canAdd: false, canEdit: false, canDelete: false },
        { menuCode: 'MAIN_TASK', canView: true, canAdd: true, canEdit: true, canDelete: false },
        { menuCode: 'SQUARE_FEET', canView: true, canAdd: true, canEdit: true, canDelete: false },
        { menuCode: 'FIXED_RENT', canView: true, canAdd: true, canEdit: true, canDelete: false },
        { menuCode: 'DAILY_RENT', canView: true, canAdd: true, canEdit: true, canDelete: false },
      ],
    },
  ])

  await Menu.insertMany([
    { companyId: companies[0].companyId, menuName: 'Dashboard', menuCode: 'DASHBOARD', menuDescription: 'Main overview', menuIcon: 'Dashboard', menuUrl: '/dashboard', displayOrder: 1, status: 'ACTIVE' },
    { companyId: companies[0].companyId, menuName: 'Employees', menuCode: 'EMPLOYEE', menuDescription: 'Manage employees', menuIcon: 'People', menuUrl: '/employees', displayOrder: 2, status: 'ACTIVE' },
    { companyId: companies[0].companyId, menuName: 'Menu Management', menuCode: 'MENU_MANAGEMENT', menuDescription: 'Configure navigation', menuIcon: 'Menu', menuUrl: '/menus', displayOrder: 3, status: 'ACTIVE' },
    { companyId: companies[0].companyId, menuName: 'Company Settings', menuCode: 'COMPANY_SETTINGS', menuDescription: 'Configure company branding', menuIcon: 'Settings', menuUrl: '/company-settings', displayOrder: 4, status: 'ACTIVE' },
    { companyId: companies[0].companyId, menuName: 'Main Task', menuCode: 'MAIN_TASK', menuDescription: 'Manage customer tasks', menuIcon: 'Dashboard', menuUrl: '/main-task', displayOrder: 6, status: 'ACTIVE' },
    { companyId: companies[1].companyId, menuName: 'Dashboard', menuCode: 'DASHBOARD', menuDescription: 'Main overview', menuIcon: 'Dashboard', menuUrl: '/dashboard', displayOrder: 1, status: 'ACTIVE' },
    { companyId: companies[1].companyId, menuName: 'Orders', menuCode: 'ORDERS', menuDescription: 'Manage orders', menuIcon: 'ShoppingCart', menuUrl: '/orders', displayOrder: 2, status: 'ACTIVE' },
  ])
  console.log('Seed complete')
  console.log(`Northstar login: northstar.admin / Password123!`)
  console.log(`Greenleaf login: greenleaf.admin / Password123!`)
  await mongoose.disconnect()
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
