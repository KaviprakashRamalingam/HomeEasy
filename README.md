# Household HQ

A modern web application for managing shared household resources, expenses, and responsibilities.

## Project Structure
This is a monorepo containing:
- `apps/web`: React frontend (Vite + Tailwind CSS)
- `apps/api`: Node.js backend (Express + Prisma + PostgreSQL)

## Getting Started

### Prerequisites
- Node.js (v16+)
- PostgreSQL

### Installation

1. **Install Dependencies**
   ```bash
   # Root (if using workspaces, otherwise install in each app)
   cd apps/api && npm install
   cd ../web && npm install
   ```

2. **Backend Setup**
   - Create a `.env` file in `apps/api` with:
     ```
     DATABASE_URL="postgresql://user:password@localhost:5432/household_hq?schema=public"
     JWT_SECRET="your-secret-key"
     ```
   - Run database migrations and seed data:
     ```bash
     cd apps/api
     npx prisma migrate dev --name init
     npx prisma db seed
     ```

3. **Frontend Setup**
   - No specific env vars required for MVP (defaults to localhost:3001).

### Running the App

1. **Start Backend**
   ```bash
   cd apps/api
   npm run dev
   ```
   Server will start on `http://localhost:3001`.

2. **Start Frontend**
   ```bash
   cd apps/web
   npm run dev
   ```
   App will start on `http://localhost:5173`.

### Demo Credentials
After seeding, you can log in with:
- **Email**: `admin@example.com`
- **Password**: `password123`

## Features
- **Dashboard**: Overview of household activity.
- **Orders**: Track shared orders.
- **Bills**: Manage utility bills and due dates.
- **Expenses**: Split costs and view balances.
- **Subscriptions**: Track recurring services.
- **Passwords**: Share credentials securely.
- **Gallery**: Shared photo albums.
- **Events**: Household calendar.
- **Alerts**: Important notifications.
