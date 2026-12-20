# SalonBook — Client

SalonBook is a full-stack, role-based salon appointment booking platform where customers can browse salon services, request appointments, manage bookings, and pay for confirmed appointments securely through Stripe Checkout. Administrators manage services, appointment requests, customers, and payment transactions from a dedicated role-based dashboard.

This repository contains the **Next.js** frontend application.

## Live Website & Repositories

- **Live Website:** https://salonbook-client-mauve.vercel.app
- **Client Repository:** https://github.com/Mahathir003/salonbook-client
- **Server Repository:** https://github.com/Mahathir003/salonbook-server

## Key Features

- **Home Page:** Salon-themed hero banner, How It Works section, Featured Salon Services (active database services), and clickable Salon Service Categories.
- **Public Service Catalog (`/services`):** Browse active services, search by service name, filter by category (including via `?category=` links), and sort by price (low-to-high / high-to-low).
- **Protected Service Details & Booking (`/services/[id]`):** Redirects unauthenticated users to Sign In, blocks booking on inactive services and for admin accounts, and prevents duplicate active time slots.
- **Authentication (Better Auth + JWT):** Email/password registration (min 6 chars with uppercase & lowercase validation + optional profile image upload via ImgBB or URL), credential login, Google OAuth, role-based redirects, and first-party `/api/*` rewrite proxy.
- **Navbar Profile Dropdown & Responsive Footer:** Immediate auth-state updates, avatar/name dropdown with Dashboard & Logout, and footer with contact info, hours, address, and social links.
- **Customer Dashboard (`/dashboard`):** Sidebar layout with Overview (4 stats), My Appointments (service image, request date, details modal, confirm-dialog cancel for pending bookings, Stripe Pay Now for confirmed bookings), Payment History, and My Profile (with ImgBB upload).
- **Admin Dashboard (`/admin/dashboard`):** Sidebar layout with Overview (6 stats), Manage Services (add/edit with ImgBB image upload, activate/deactivate toggle, confirm-dialog delete), Manage Appointments (details modal, customer message, request date, confirm pending, cancel pending/confirmed with confirm dialog), Manage Users (details modal, block/unblock with confirm dialog), read-only Transactions table, and My Profile.
- **UX & Error Handling:** Custom 404 page, toast notifications (`react-hot-toast`), confirmation modals, and responsive loaders throughout.

## Technology Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Authentication Client:** Better Auth (`better-auth/react`)
- **HTTP Client:** Axios
- **Image Uploads:** ImgBB
- **Notifications & Icons:** React Hot Toast, Lucide React

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Mahathir003/salonbook-client.git
   cd salonbook-client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the root directory and add the required environment variables listed below.

## Running Locally

```bash
# Development server (http://localhost:3000)
npm run dev

# Production build & start
npm run build
npm run start

# Lint check
npm run lint
```

## Required Environment Variables

Add these variable **names** to `.env.local` (never commit actual secret values):

- `NEXT_PUBLIC_API_URL`
- `BACKEND_URL` *(optional server-side rewrite target; defaults to `NEXT_PUBLIC_API_URL`)*
- `NEXT_PUBLIC_IMGBB_API_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
