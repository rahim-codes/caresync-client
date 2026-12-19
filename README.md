# CareSync: Telehealth & Specialist Care Booking (Client)

CareSync helps patients find verified specialists, book in-person or video consultations, pay online with Stripe and keep their prescriptions in one place. Doctors manage their schedule and patient queue, and admins verify licences and audit the platform.

- **Live site:** https://caresync-client-orcin.vercel.app
- **API repository:** https://github.com/rahim-codes/caresync-server

## Test accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@caresync.com | Admin@1234 |
| Doctor / Operator | doctor@caresync.com | Doctor@1234 |
| Patient | patient@caresync.com | Patient@1234 |

The other seeded doctors and patients use the same passwords (`Doctor@1234` / `Patient@1234`).

**Stripe test card:** `4242 4242 4242 4242`, any future expiry, any CVC.

## Features

**Public**
- Animated hero with doctor and city search, featured doctors from MongoDB, the six core departments, a four-step "How it works" section, live trust metrics and a testimonial slider
- All Doctors catalog: keyword search plus department, city, fee range and consultation-mode filters, sorting and server-side pagination, all kept in the URL
- Doctor profiles with reviews, a date picker over open slots and Stripe checkout
- AI Health Assistant (Google Gemini): symptom triage, urgency level, recommended department and matching specialists, with a medical disclaimer
- About (vision, mission, advisory team, partner centers, clinical standards) and Contact (support ticket form, hotlines, 999 emergency, embedded map)
- Light and dark theme

**Patient dashboard**
- Appointments with status badges, cancellation (paid bookings are refunded automatically), Pay now for unpaid bookings, and reviews after completion
- Payment history with downloadable PDF receipts
- Digital prescriptions and consultation notes as PDF
- Saved specialists (wishlist)

**Doctor / Operator dashboard**
- Professional profile submitted for admin verification (licence upload via ImgBB)
- Slot management with overlap protection
- Patient queue: attendance, Pending → In-Progress → Completed, medical history, digital prescription editor and notes with attachments
- Analytics: revenue, appointments by month, status and mode breakdowns, recent reviews

**Admin dashboard**
- Global analytics: total revenue, users, active appointments, top specialties and doctors
- Doctor verification with licence inspection, approve or reject with a note, verified-badge toggle and suspension
- User role management and account suspension
- All appointments, transaction audit with summary, department CRUD and support tickets

**Account**
- Email/password sign-up (at least 6 characters, one uppercase and one lowercase letter) and Google sign-in through BetterAuth
- Profile settings: name, phone, bio and avatar upload

## Tech stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Base UI), BetterAuth with the MongoDB adapter, framer-motion, Recharts, jsPDF, react-toastify and next-themes.

### How auth reaches the API

BetterAuth runs in Next.js. `GET /api/token` reads the session cookie and signs a 15-minute HS256 JWT (`sub` = user id). `lib/api.ts` caches that token and sends it to the Express API as `Authorization: Bearer …`. The API verifies it, re-reads the user's current role and status, and returns 401 or 403.

## Getting started

```bash
git clone https://github.com/rahim-codes/caresync-client.git
cd caresync-client
npm install
cp .env.example .env   # fill in the values
npm run dev            # http://localhost:3000
```

Start the [API](https://github.com/rahim-codes/caresync-server) on port 5000 as well. To load demo data, run `npm run seed` in the server repo while this app is running: the seed creates accounts through BetterAuth's sign-up endpoint.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
