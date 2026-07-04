# GrowWealth – Bank Investment Web Application

GrowWealth is a production-ready, beautiful fintech application where users allocate capital to investment plan contracts, receiving automatically compounded or distributed profits every **2 days (48 hours)**.

## Key Features

1. **Compounding Yield Contracts**: Choose from Basic (1.2%), Premium (2.1%), or VIP (3.0%) bi-daily rate tiers.
2. **Automated Profit Calculation**: A robust server-side profit scheduler processing due investments accurately, surviving restarts.
3. **Wallet Ledgers**: Full accounting history, simulated deposits, and manual administrator withdrawal settlement workflows.
4. **Secure NextAuth Integration**: Protected endpoints, custom middleware rules, and cryptographic bcrypt hashing.
5. **Referral Rewards**: Invite friends, trace conversion signups, and monitor commission allocations.
6. **Admin panel Dashboard**: Manual balance corrections, investment modifications, and withdrawal approval/rejection operations.

---

## Tech Stack

- **Frontend & Routing**: Next.js 15 (App Router) + TypeScript
- **Styling & UI**: Tailwind CSS + Shadcn UI compatibility custom wrappers + Lucide icons
- **State Management**: Zustand
- **Database & Schemas**: MongoDB & Mongoose
- **Scheduler**: node-cron (startup recovery supported)
- **Charts**: Recharts

---

## Setup & Running Locally

### 1. Prerequisite Installations
- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas URI

### 2. Configure Environment Variables
Create a `.env.local` file inside the root directory with the following variables:
```env
MONGODB_URI=mongodb://localhost:27017/growwealth
NEXTAUTH_SECRET=your-super-secret-key-change-this-in-production-min-32-chars
NEXTAUTH_URL=http://localhost:3000
CRON_SECRET=your-cron-secret-key-for-api-endpoint
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3050) inside your web browser.

---

## Seed Accounts (Added on First Run Automatically)

- **Admin Account**:
  - Email: `admin@growwealth.com`
  - Password: `admin123`
- **Standard User Accounts**:
  - Email: `john@example.com` | Password: `password123`
  - Email: `sarah@example.com` | Password: `password123`

---

## Production Deployment via Docker

### Build the Image
```bash
docker build -t growwealth .
```

### Start the Container
```bash
docker run -p 3000:3000 \
  -e MONGODB_URI="your_mongodb_atlas_uri" \
  -e NEXTAUTH_SECRET="your_nextauth_secret" \
  -e NEXTAUTH_URL="https://yourdomain.com" \
  growwealth
```
The application will start listening on port `3000`.
