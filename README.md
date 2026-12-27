<div align="center">

# SalonBook — Client

**A modern, full-stack salon appointment booking platform with role-based dashboards, Google OAuth, ImgBB image uploads, and Stripe Checkout.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-salonbook--client-d97706?style=for-the-badge&logo=vercel&logoColor=white)](https://salonbook-client-mauve.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Live Website](https://salonbook-client-mauve.vercel.app) • [Server Repository](https://github.com/Mahathir003/salonbook-server) • [Screenshots](#-screenshots) • [Run Locally](#-running-locally)

</div>

---

## Overview

**SalonBook** lets customers browse salon services, search and sort treatments, request conflict-free appointment slots, track booking status, and pay for confirmed appointments securely through **Stripe Checkout**. Administrators manage services (with ImgBB image uploads), review and confirm/cancel appointment requests, moderate registered customers, and monitor verified payment transactions from a dedicated sidebar dashboard.

> **Portfolio Quick Preview:** Click **Try Demo Customer** on the Sign In or Sign Up page for instant one-click access (no signup required). Demo mode is strictly customer-only with payments and profile editing safely disabled and active test bookings capped at 5.

---

## Screenshots

### Customer Experience

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/services-catalog.jpg" alt="Browse Services Catalog" />
      <br /><sub><b>Browse Services</b> — Search, category filters, and price sorting</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/service-details.jpg" alt="Service Details and Booking Form" />
      <br /><sub><b>Service Details & Booking</b> — Protected page with date, time slots & notes</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/customer-dashboard.png" alt="Customer Dashboard" />
      <br /><sub><b>Customer Dashboard</b> — Sidebar layout, stats & Stripe Pay Now action</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/payment-success.png" alt="Payment Successful Page" />
      <br /><sub><b>Payment Confirmation</b> — Verified Stripe redirect with navbar & footer</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/screenshots/stripe-checkout.png" alt="Stripe Hosted Checkout" width="85%" />
  <br /><sub><b>Stripe Hosted Checkout (Test Mode)</b> — Card & wallet checkout with currency conversion</sub>
</p>

### Admin Panel

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/admin-overview.png" alt="Admin Overview Dashboard" />
      <br /><sub><b>Admin Overview</b> — 6 live KPI cards & latest appointment requests</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/admin-services.png" alt="Admin Manage Services" />
      <br /><sub><b>Manage Services</b> — Add/edit form with ImgBB upload, toggle & delete</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/admin-appointments.png" alt="Admin Manage Appointments" />
      <br /><sub><b>Manage Appointments</b> — Details modal, Confirm pending & Cancel actions</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/admin-users.png" alt="Admin Manage Users" />
      <br /><sub><b>Manage Users</b> — Customer directory with details & Block/Unblock controls</sub>
    </td>
  </tr>
</table>

---

## Key Features

- **Home & Discovery:** Salon-themed hero banner, How It Works section, Featured Salon Services (active DB records), and dynamic clickable Service Categories.
- **Public Service Catalog (`/services`):** Browse active services, search by name, filter by category (synced with `?category=` URL params), and sort by price.
- **Protected Booking Flow (`/services/[id]`):** Redirects unauthenticated visitors to Sign In, disables booking for inactive services and admins, and prevents duplicate active time slots.
- **Authentication (Better Auth + JWT):**
  - Email/password sign-up (min 6 chars, uppercase + lowercase validation, optional ImgBB avatar upload or URL) and sign-in
  - **Google OAuth** with first-party `/api/*` rewrite proxy (prevents cross-site cookie blocking in Firefox/Safari)
  - One-click **Demo Customer** preview login with server-side restrictions
  - Role-based redirects and protected route guards
- **Customer Dashboard (`/dashboard`):** Responsive sidebar layout with Overview (4 stats), My Appointments (service thumbnails, request date, details modal, cancel confirmation modal, Stripe Pay Now), Payment History, and My Profile.
- **Admin Dashboard (`/admin/dashboard`):** Responsive sidebar layout with Overview (6 stats), Manage Services (CRUD, ImgBB image upload, active/inactive toggle, delete confirmation), Manage Appointments (details modal with customer note, confirm pending, cancel pending/confirmed with paid-booking warning), Manage Users (details modal, block/unblock), read-only Transactions table, and My Profile.
- **Polish & Error Handling:** Navbar profile dropdown, responsive footer with social links, custom 404 page, toast notifications (`react-hot-toast`), confirmation dialogs, and loading states.

---

## Technology Stack

| Category | Technologies |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4 |
| **Auth Client** | Better Auth (`better-auth/react`) |
| **HTTP Client** | Axios |
| **Image Hosting** | ImgBB API |
| **Payments** | Stripe Hosted Checkout |
| **UI & Feedback** | Lucide React, React Hot Toast |

---

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Mahathir003/salonbook-client.git
   cd salonbook-client
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Create `.env.local`** in the project root and add the variable names listed below.

## Running Locally

```bash
# Start development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Run production server
npm run start

# Run ESLint
npm run lint
```

## Required Environment Variables

Add these variable **names** to `.env.local` and your Vercel project settings (never commit actual secret values):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express API base URL (e.g. `http://localhost:5000/api`) |
| `BACKEND_URL` | *(Optional)* Server-side target for Next.js `/api/*` rewrite proxy |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImgBB API key for service and profile image uploads |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | *(Optional)* Reserved for client-side Stripe tooling |

---

## Links

- **Live Website:** https://salonbook-client-mauve.vercel.app
- **Client Repository:** https://github.com/Mahathir003/salonbook-client
- **Server Repository:** https://github.com/Mahathir003/salonbook-server
