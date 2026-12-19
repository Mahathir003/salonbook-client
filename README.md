# SalonBook — Client

SalonBook is a full-stack, role-based salon appointment booking platform where customers can browse services, submit appointment requests, manage their bookings, and pay for confirmed appointments via Stripe Checkout. This repository contains the **Next.js** frontend application.

## Live Website & Repositories

- **Live Website:** https://your-salonbook-client.vercel.app _(update after Vercel deployment)_
- **Client Repository:** https://github.com/Mahathir003/salonbook-client
- **Server Repository:** https://github.com/Mahathir003/salonbook-server

## Key Features

- **Public Service Catalog:** Browse active salon services, search by service name, filter by category, and sort by price (Low-to-High / High-to-Low).
- **Authentication & Role-Based Protection:** Sign up and sign in with role-based redirects for Customers (`/dashboard`) and Admins (`/admin/dashboard`), protected routes, and toast feedback.
- **Customer Dashboard:** View booking stats, submit appointment requests for specific dates and time slots, cancel pending requests, and pay for confirmed appointments via Stripe Checkout.
- **Stripe Payment Return Flows:** Dedicated `/payment/success` and `/payment/cancel` pages integrated with Stripe Checkout.
- **Admin Dashboard:** View platform statistics (customers, active services, pending bookings, paid bookings), confirm or cancel appointments, and add or delete salon services.
- **Responsive UI:** Built with Tailwind CSS and Lucide icons for desktop, tablet, and mobile screens.

## Technology Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Notifications & Icons:** React Hot Toast, Lucide React

## Installation & Running Locally

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Mahathir003/salonbook-client.git](https://github.com/Mahathir003/salonbook-client.git)
   cd salonbook-client
   ```
