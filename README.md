# COACHING-INSTITUTE-MANAGEMENT-APP

**Demo Link (live pitching & walkthroughs):** https://coaching-institute-management-app.vercel.app

**Coaching Institutes Link (Cloudflare — onboarding & selling):** https://coaching-institute-management-app.pages.dev

A mobile-first, white-label app that takes a local coaching institute **offline se online**. Every institute can put its own name, logo, brand color, and theme on the app, so it feels custom-built for them.

## Demo

The app opens in **Instant Demo Mode** — no OTP needed. On the login screen, tap any role (Student / Parent / Teacher / Owner) to jump straight into a realistic, pre-filled demo account (100 students, ₹1,70,000 collected, 15 pending fees, Class 10 & Class 12 batches, notes, and test results).

During a live pitch, use the **Viewing as** dropdown in the top bar to switch roles in one tap, and turn on **🎯 Pitch Guide** for a guided walkthrough with a **Next Feature →** button.

## What it can do

- **White-label branding** — coaching name, tagline, logo (or auto initials), brand color, Light / Dark / Auto theme, and card styles. Changes apply across the whole app instantly, with a live preview.
- **Owner** — fee collection dashboard with defaulter list and 1-tap WhatsApp reminders, broadcast announcements, and the Branding Studio.
- **Teacher** — batch list with subject mapping, 1-minute batch attendance marking (auto parent alerts), and multi-subject test marks entry with auto ranks.
- **Parent** — live child attendance calendar, UPI fee payment, branded PDF receipts, and test results.
- **Student** — daily timetable with live "ABHI" badge, subject-wise notes/DPPs, and test analytics.
- **Pitch Guide** — Hinglish feature spotlights and a guided next-step tour for sales demos.

## Roles

- **Student** — timetable, notes, results
- **Parent** — attendance, fees, results
- **Teacher** — batches (with subject mapping), attendance marking, marks entry
- **Owner** — fees dashboard, announcements, branding

## Tech

Next.js (App Router) + Tailwind CSS + TypeScript. Data is seeded locally for the demo and structured to plug into Supabase later.

## Responsive

Mobile-first single column with bottom navigation on phones; balanced 2-column card grids on tablets; a left sidebar rail + spacious workspace on laptops/desktops. Zero horizontal scroll, 16px inputs to avoid mobile zoom, and print-friendly receipts/reports.

## Security (multi-tenant)

- Every tenant-owned table carries `coaching_id`; the full schema, Row-Level Security policies, and a `demo_coaching_id` seed live in `supabase/schema.sql`.
- RLS enforces: same-coaching access only, teacher scoping to assigned `batch_id` + `subject`, and student/parent access limited to their own/child's rows. The `service_role` key never reaches the browser.
- Student/parent phone numbers are protected by composite uniqueness `(coaching_id, phone_number)` and are only exposed to the Owner.
- Demo data is isolated under `demo_coaching_id`, so pitch testing never touches a real institute's data.

## Deployment

- **Demo link (Vercel):** keeps `NEXT_PUBLIC_APP_MODE=demo` — 1-click role switching, Pitch Guide, and sample data stay on.
- **Coaching institutes link (Cloudflare Pages):** set `NEXT_PUBLIC_APP_MODE=client` and `NEXT_PUBLIC_DEFAULT_COACHING_ID` for the real institute. Build with `npm run pages:build` and deploy `.vercel/output/static` via Wrangler (`npm run pages:dev` for local preview). Note: `@cloudflare/next-on-pages` runs reliably on Linux/macOS/WSL (its Vercel CLI step is flaky on native Windows).

```bash
# Cloudflare Pages build (run on Linux/macOS/WSL or in CI)
npm run pages:build
npx wrangler pages deploy .vercel/output/static
```

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000