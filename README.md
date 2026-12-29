# Workledger

A complete multi-tenant SaaS starter built with React, Material UI, Node.js, Express, and MongoDB.

## Features

- Company self-registration and tenant-specific themes
- JWT/HttpOnly-cookie authentication
- SUPER_ADMIN role authorization
- Logical tenant isolation by company ID
- Dynamic parent/child navigation menus
- Menu CRUD with search, sorting, pagination, and status toggles
- Company branding management
- Seed data for two sample companies
- Employee Master with tenant-scoped soft delete
- Square Feet, Fixed Rent and Daily Rent task management
- Photo uploads and audit logging
- Role and permission assignment

## Prerequisites

- Node.js 20 or newer
- npm
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

1. Start MongoDB.

2. Configure the backend:

```powershell
Copy-Item server/.env.example server/.env
cd server
npm install
npm run seed
npm run dev
```

3. Configure and start the frontend in a second terminal:

```powershell
Copy-Item client/.env.example client/.env
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Seeded logins

All seeded users use password `Password123!`.

- Northstar: `northstar.admin`
- Greenleaf: `greenleaf.admin`

## API examples

Signup:

```http
POST http://localhost:5000/api/auth/signup
Content-Type: application/json

{
  "name": "John",
  "email": "john@example.com",
  "mobile": "9876543210",
  "username": "john",
  "password": "Password123!",
  "companyName": "ABC Technologies",
  "theme": {
    "menuBackground": "#1E293B",
    "menuText": "#FFFFFF",
    "headerBackground": "#FFFFFF",
    "headerText": "#111827",
    "primaryColor": "#4F46E5",
    "secondaryColor": "#10B981",
    "pageBackground": "#F8FAFC",
    "textColor": "#0F172A"
  }
}
```

Login:

```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "identifier": "northstar.admin",
  "password": "Password123!"
}
```

Create a menu with the HttpOnly session cookie:

```http
POST http://localhost:5000/api/menus
Content-Type: application/json

{
  "menuName": "Employees",
  "menuCode": "EMP",
  "menuDescription": "Employee management",
  "menuIcon": "People",
  "menuUrl": "/employees",
  "parentMenuId": null,
  "displayOrder": 2,
  "status": "ACTIVE"
}
```

Tenant isolation is enforced by authentication middleware and every tenant-owned query is scoped using the verified JWT `companyId`.
