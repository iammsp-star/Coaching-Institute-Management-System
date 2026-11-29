# COACHING-INSTITUTE-MANAGEMENT-APP

**Live Demo:** https://coaching-institute-management-app.vercel.app

A mobile-first, white-label app that takes a local coaching institute **offline se online**. Every institute can put its own name, logo, brand color, and theme on the app, so it feels custom-built for them.

## Demo

| Screen | What you see |
| --- | --- |
| Login | Institute logo + name, mobile number, 4-digit OTP, role picker |
| Branding Studio | Change name, logo, colors, theme, and preview everything live |

Open the demo, tap **Owner? Customize this app** on the login screen to try the Branding Studio.

## What it can do

- **White-label branding** — set the coaching name, tagline, and logo (or auto initials), pick a brand color, and switch Light / Dark / Auto plus card styles. Changes apply across the whole app instantly.
- **Branded login** — mobile + OTP entry with Student / Parent / Teacher / Malik roles.
- **Live preview** — see the login screen, timetable, and fee receipt update as you edit branding.

## Roles

- **Student** — timetable, notes, results
- **Parent** — attendance, fees, results
- **Teacher** — attendance marking, marks entry
- **Malik (Owner)** — fees dashboard, announcements, branding, batches

## Tech

Next.js (App Router) + Tailwind CSS + TypeScript. Data is stored locally for now and structured to plug into Supabase later.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000