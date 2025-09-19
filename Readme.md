# Multi-Tenant SaaS Notes Application

## 📌 Overview

This is a **multi-tenant SaaS Notes Application** built with **Next.js (frontend)**, **Node.js + Express (backend)**, and **MongoDB (database)**.  
It supports multiple tenants (companies), role-based access control, subscription-based feature gating, and strict tenant data isolation.

Deployed on **Vercel** (both frontend and backend).

---

## 🚀 Tech Stack

- **Frontend**: Next.js (React, TailwindCSS)
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose ODM)
- **Authentication & Organization Management**: [Clerk](https://clerk.com/)
- **Deployment**: Vercel (frontend + backend)
- **Auth Tokens**: JWT (signed with Clerk public key)
- **CORS**: Enabled for frontend-backend communication

---

## 🏗 Multi-Tenancy Approach

This project uses the **shared schema with tenant ID column** approach:

- A single `User` collection and `Note` collection.
- Each record is scoped by **`org_id`** (organization identifier from Clerk).
- **Tenant isolation** is enforced in every API route by filtering with `org_id`.

This ensures that data belonging to one tenant cannot be accessed by another.

---

## 👥 Roles & Permissions

- **Admin**
  - Can invite users to their tenant.
  - Can approve **Pro plan upgrade requests**.
- **Member**
  - Can create, view, edit, and delete **only their own notes**.
  - Can view notes added by other members in the same tenant.
  - Cannot invite users or approve upgrades.
  - Can only be a memeber of one tenant/organization

---

## 🔑 Test Accounts

All accounts use the password: `password`

### Tenant: **Acme**

- Admin: `admin@acme.test.com`
- Member: `user@acme.test.com`

### Tenant: **Globex**

- Admin: `admin@globex.test.com`
- Member: `user@globex.test.com`

---

## 💳 Subscription Plans

- **Free Plan**
  - Max **3 notes** per tenant.
- **Pro Plan**
  - Unlimited notes.
- **Upgrade Flow**
  - Members click **“Upgrade to Pro”** button → request is sent to Admin.
  - Admin approves request via **Admin Panel**.
  - Limit is removed immediately.

---

## 📂 Database Schemas

### **User Schema**

```js
const userSchema = new Schema({
  userID: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  org_id: { type: String, required: true },
  org_role: { type: String, enum: ["org:member", "org:admin"], required: true },
  org_slug: { type: String, required: true },
  isPremium: { type: Boolean, default: false },
  freeLimit: { type: Number, default: 0, min: 0, max: 3 },
  appliedForPremium: { type: Boolean, default: false },
});
```

### **Note Schema**

```js
const noteSchema = new Schema({
  note: { type: String, required: true },
  org_id: { type: String, required: true },
  addedBy: {
    email: { type: String, required: true },
    userID: { type: String, required: true },
  },
});
```

---

## 📡 API Endpoints

### Health

- `GET /health` → `{ "status": "ok" }`

### Auth & Users

- JWT-based auth handled via Clerk (middleware validates and populates `req.user`).

### Notes

- `POST /notes` → Create a note (tenant-scoped).
- `GET /notes` → List all notes for the tenant.
- `PUT /notes/:id` → Update a note (only by creator).
- `DELETE /notes/:id` → Delete a note (only by creator).

### Subscription

- `POST /tenants/:slug/upgrade` → Upgrade tenant to Pro (Admin only).

---

## 🖥️ Frontend Functionality

- Login with Clerk (using test accounts).
- For **Members**:
  - View all notes of their tenant.
  - Create, edit, delete **their own notes**.
  - View other members’ notes (read-only).
  - See **“Upgrade to Pro”** button when Free plan limit is reached.
- For **Admins**:
  - Access **Admin Panel**.
  - Invite new users.
  - Approve upgrade requests.

---

## 🌐 Deployment URLs

- **Frontend (Next.js)** → [https://multi-tenant-platform-six.vercel.app/]
- **Backend (Express API)** → [https://multi-tenant-platform.onrender.com]

Example:

- **Admin Panel**:  
  `https://multi-tenant-platform-six.vercel.app/` → Login with tenant’s Admin account.

# Tenant URLs

Normally tenants use subdomains (e.g. `acme.myapp.com`).  
Vercel’s `*.vercel.app` doesn’t allow wildcards on its domain, so we use:
https://multi-tenant-platform-six.vercel.app/?tenant=acme
Later, a custom domain will enable real subdomains.

- **Tenant Subdomains**:
  - `https://multi-tenant-platform-six.vercel.app/?tenant=acme` → Login with Acme accounts.
  - `https://multi-tenant-platform-six.vercel.app/?tenant=globex` → Login with Globex accounts.

---

## ▶️ How to Use

1. **Admin Login**

   - Go to `https://multi-tenant-platform-six.vercel.app/`
   - Login with the admin account of the tenant (`admin@acme.test` or `admin@globex.test`).
   - Manage members, approve Pro plan upgrades.

2. **Member Login**
   - Go to `https://multi-tenant-platform-six.vercel.app/?tenant=acme` (for Acme) or `https://multi-tenant-platform-six.vercel.app/?tenant=globex` (for Globex).
   - Login with the respective member account.
   - Create notes (max 3 in Free plan).
   - Request upgrade if needed.

---

## ✅ Assignment Coverage

This implementation satisfies all requirements:

- Multi-tenancy with strict data isolation.
- JWT-based authentication with Clerk integration.
- Role-based access (Admin, Member).
- Free vs Pro subscription feature gating.
- CRUD Notes API with tenant isolation and role enforcement.
- Upgrade endpoint for Admin.
- Deployed backend & frontend on Vercel with CORS enabled.
- Health endpoint.
- Minimal frontend for login, notes, and upgrade flow.

---
