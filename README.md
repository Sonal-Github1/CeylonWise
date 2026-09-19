# 🇱🇰 CeylonWise — Smart Tourist Destination & Route Planner Platform

CeylonWise is a modern web application designed to help travelers explore, plan, and navigate their journeys across Sri Lanka with ease. Built with a clean glassmorphism aesthetic and optimized user experience, it features custom itinerary creation, real-time route planning, and personalized travel management.

---

## 🚀 Key Features

- **Smart Route Planner:** Fully integrated into the homepage for instant custom journey mapping across Sri Lanka's finest destinations.
- **Unified Authentication:** A sleek, dynamic sign-in and sign-up interface equipped with social login options (Google & GitHub) and standard form validation.
- **Personal User Profile:** A dedicated dashboard (`/user`) allowing travelers to manage their member details, view journey history, access bookmarked saved routes, and organize personal travel notes.
- **Responsive Navigation:** A mobile-optimized responsive navigation bar with active path highlighting using Next.js `usePathname` and a fixed dropdown drawer.
- **Curated Discoveries:** Dedicated sections for top trending spots, travel tips, destination breakdowns, and cultural guides.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Language:** TypeScript / JavaScript

---

## 📂 Project Architecture

```text
frontend/
├── app/
│   ├── auth/              # Unified Sign In / Sign Up page
│   ├── destinations/      # Tourist hotspots and destination listings
│   ├── signin/            # Standalone sign-in route fallback
│   ├── signup/            # Standalone sign-up route fallback
│   ├── travel-tips/       # Essential travel advice and guidelines
│   ├── Trendings/         # Top trending spots across Sri Lanka
│   ├── user/              # User profile dashboard, saved routes, and history
│   ├── layout.tsx         # Root layout configuration & metadata
│   ├── page.tsx           # Home page featuring the embedded Route Planner
│   └── globals.css        # Global styles and Tailwind configurations
├── components/            # Reusable UI components (Navbar, Footer, etc.)
└── public/                # Static assets, branding logos, and imagery