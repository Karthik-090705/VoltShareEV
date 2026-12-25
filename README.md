# VoltShare ⚡ - EV Charging Station Discovery & Sharing Platform

VoltShare is an ecosystem connecting Electric Vehicle (EV) drivers who need reliable charging with individuals and businesses that own EV chargers and want to monetize their private or commercial charging infrastructure.

---

## 🏗️ Architecture & Ecosystem Overview

```mermaid
graph TD
    subgraph MobileApp ["Unified Mobile App (React Native / Expo)"]
        A1["Borrower Mode<br/>(Discovery, Map, Bookings)"]
        A2["Giver / Host Mode<br/>(Charger Management, Requests, Payouts)"]
        A3["Instant Role Switcher<br/>(1-Tap Dual Role Account)"]
    end

    subgraph AdminPortal ["Web Super Admin (React + Vite)"]
        B1["Ecosystem Telemetry & Analytics"]
        B2["User & Station Moderation"]
        B3["Commission & Revenue Management"]
        B4["Exportable Reports (CSV/PDF)"]
    end

    subgraph BackendAPI ["Centralized Backend (Express + TypeScript + Socket.IO)"]
        D1["Dual-Role Auth & RBAC"]
        D2["Geospatial Engine (2dsphere)"]
        D3["Location Privacy Guard"]
        D4["Booking Lifecycle Controller"]
        D5["Revenue & Commission Splitter"]
    end

    subgraph Database ["Database & Cloud Services"]
        E1[("MongoDB Atlas / In-Memory Dev DB")]
        E2["Razorpay Payment Gateway"]
        E3["Google Maps Platform"]
    end

    MobileApp -->|REST & WebSockets| BackendAPI
    AdminPortal -->|REST & WebSockets| BackendAPI

    BackendAPI --> Database
```

---

## 📁 Monorepo Structure

```
VoltShare/
├── apps/
│   ├── mobile/             # React Native + Expo + Expo Router (Borrower & Host Dual-Role App)
│   └── admin-web/          # React + Vite + TypeScript + Tailwind + Recharts (Super Admin Exclusive)
├── services/
│   └── backend/            # Express.js + TypeScript + MongoDB + Socket.IO + Razorpay
├── shared/
│   └── types/              # Shared TypeScript interfaces, DTOs & domain models
├── stitch-designs/         # Reference HTML/CSS UI designs extracted from Stitch
├── test-e2e-workflow.js    # Automated End-to-End integration test suite
├── package.json            # Root workspace configuration
└── README.md
```

---

## 🔄 Dual-Role Unified Accounts (Borrower & Giver)

VoltShare implements a unified account model:
- **One Account, Both Roles**: Every user who registers has access to both `BORROWER` (finding and booking chargers) and `CHARGER_GIVER` (sharing driveway chargers, managing bookings, and earning payouts) on the same account.
- **In-App Role Switching**: Users can instantly toggle between Borrower Mode and Host Mode via the Home top bar, Profile screen, or Host tab with zero friction—no separate accounts or re-registration required.
- **Smart Authorization**: Backend routes dynamically evaluate user capabilities (`roles: ['BORROWER', 'CHARGER_GIVER']`), allowing drivers to seamlessly become hosts and vice versa.

---

## 🔑 Pre-Configured Test Accounts (Seed Data)

| Role | Name | Email | Password | Details |
|---|---|---|---|---|
| **Super Admin** | Platform Admin | `admin@voltshare.com` | `Admin@123` | Full control, financial ledger, commission settings |
| **Charger Host** | Sarah Jenkins | `sarah@voltshare.com` | `Host@123` | Host of *Travis Heights Solar Station* & *Bouldin Wallbox* |
| **Charger Host** | Marcus Vance | `marcus@voltshare.com` | `Host@123` | Host of *Oakwood Residential L2* & *Barton Hills Station* |
| **EV Driver** | Elena Rostova | `elena@voltshare.com` | `User@123` | Tesla Model 3 Long Range (`TX-ELN-33`) |
| **EV Driver** | Michael Chen | `michael@voltshare.com` | `User@123` | Hyundai Ioniq 5 (`TX-ION-55`) |

---

## 🛡️ Core Innovation: Location Privacy Protection

VoltShare enforces a strict **Location Privacy Guarantee** for private residential chargers:
1. **Prior to Approval**: Borrowers searching the map or browsing stations can see the neighborhood, city, photos, power (kW), and pricing. The exact street address is securely masked (`address.street` is stripped by the backend).
2. **Post-Approval**: Once the charger host reviews the driver's vehicle information and accepts the request, the backend unlocks the exact street address and sends a real-time notification with Google Maps navigation coordinates.
3. **Public Stations**: Fast charging hubs and commercial stations display their addresses openly.

---

## 💰 Monetization & Strict Financial Separation

For every completed charging session, the platform strictly separates gross transaction value from platform commission and host earnings:
$$\text{Gross Transaction Value} = \text{Platform Commission (e.g. 15\%)} + \text{Host Net Earnings (85\%)}$$

The platform does **not** treat booking totals as platform revenue; earnings are disbursed into host account balances and tracked for withdrawal.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **pnpm**

### 2. Configure Environment Variables
Inside `services/backend/.env`:
```env
PORT=5000
NODE_ENV=development
# Leave blank to use instant embedded in-memory MongoDB, or provide your Atlas URI:
MONGODB_URI=
JWT_SECRET=voltshare_jwt_ultra_secure_secret_token_2026_dev
RAZORPAY_KEY_ID=rzp_test_voltshare_2026
RAZORPAY_KEY_SECRET=voltshare_rzp_mock_secret_key_prod
```

### 3. Install Dependencies & Seed Database
```bash
# Install backend dependencies
cd services/backend
npm install

# Seed database with realistic stations, users, and bookings
npm run seed
```

### 4. Running the Ecosystem

#### Start Central Backend API (Port 5000)
```bash
cd services/backend
npm run dev
```

#### Start Super Admin Web Dashboard (Port 5173)
```bash
cd apps/admin-web
npm install
npm run dev
# Open in browser: http://localhost:5173 (Super Admin exclusive)
```

#### Start Cross-Platform Mobile App (Borrower & Host Dual-Role)
```bash
cd apps/mobile
npm install
npx expo start -c
# Scan QR code on your phone with Expo Go, or press 'w' for web preview
```

---

## 🧪 Automated End-to-End Test Suite

Run the full end-to-end integration test to verify the complete borrower-to-owner booking workflow, location privacy unlocking, payment verification, and admin telemetry:

```bash
# Ensure backend is running, then in root directory:
node test-e2e-workflow.js
```

---

## 📄 License
ISC License © VoltShare Team.
