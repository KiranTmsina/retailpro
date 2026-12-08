# RetailPro — Subscription-Based Multi-Tenant Retail Management System

A full-stack, production-quality SaaS Retail Management System built with **Next.js App Router**, **TypeScript**, **MongoDB Atlas (Mongoose)**, **Tailwind CSS**, **Nodemailer (Gmail SMTP)**, and **eSewa ePay**.

## Features

- **Public Website**: Landing page, Features, Pricing (Basic, Standard, Premium), About, Contact.
- **Authentication**: Registration with business creation, Login, Email verification via Gmail, Forgot/Reset Password, Change Password, HTTP-only JWT sessions, bcrypt hashing.
- **Multi-Tenant Isolation**: Every business has a unique `businessId` enforced on all server-side queries and mutations.
- **eSewa ePay Integration**: Official eSewa v2 form submission + server-side transaction verification + payment history.
- **Shop Owner Dashboard**: Dynamic analytics, POS Billing with printable invoices, Product CRUD, Category management, Inventory & Stock Movements, Customers, Suppliers, Purchases, Expenses, and CSV/PDF Reports.
- **Super Admin Panel**: System-wide statistics, tenant business activation/suspension, user & subscription monitoring, and eSewa payment logs.

## Local Setup (Windows / macOS / Linux)

1. Copy `.env.example` to `.env.local` and fill in your credentials:
   - `MONGODB_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (32+ character random string)
   - `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` (Gmail App Password)
   - `ESEWA_PAYMENT_URL`, `ESEWA_STATUS_URL`, `ESEWA_MERCHANT_CODE`, `ESEWA_SECRET_KEY`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

## Vercel Deployment

1. Push this repository to GitHub (`.env.local` is gitignored).
2. Import the repository in [Vercel](https://vercel.com).
3. Add all environment variables from `.env.example` in Vercel Project Settings, setting `NEXT_PUBLIC_APP_URL` to your Vercel domain.
4. Deploy!
