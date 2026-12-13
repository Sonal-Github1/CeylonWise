This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Run the itinerary backend

The frontend can be run on its own, but generating an AI itinerary requires the
FastAPI backend. Configure `GROQ_API_KEY` in `backend/.env`, then start it from
the repository root:

```bash
cd backend
python main.py
```

The backend listens on port `8000`; keep it running alongside the Next.js
development server.

## Route planning and map

- The map is rendered with Leaflet and OpenStreetMap standard tiles. It is
  locked by default to avoid accidental map gestures. Choose **Unlock map** to
  enable panning, zooming, and marker interaction; choose **Lock map** to
  disable them again.
- AI itinerary generation uses the user's preferences and route controls to
  choose and order stops. The map follows this sequence: starting point,
  user-entered waypoints, AI-recommended destinations, then the optional final
  destination. It does not reorder stops to find the shortest itinerary.
- Place names are geocoded through OpenStreetMap Nominatim. Route geometry and
  distance/time estimates use OSRM road routing; bicycle mode uses the
  OpenStreetMap bicycle router. Bus and train estimates are road references,
  not transit schedules.
- Signed-in users can choose **Use my location** to request browser location
  permission. The detected place fills the starting point only when it is
  blank. Location is opt-in and is not saved to the user's profile.
- Route weather forecasts use Open-Meteo.

For the detailed current input-to-route flow, see
[`../backend/route_determination_logic.txt`](../backend/route_determination_logic.txt).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Authentication setup

Email/password authentication uses the PostgreSQL database defined by the Prisma schema. Copy `frontend/.env.example` to `frontend/.env`, then set `DATABASE_URL` and replace `AUTH_SECRET` with a random value of at least 32 characters. You can generate a secret with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

For a local development database, apply the schema from the `frontend` directory with:

```bash
npx prisma db push
```

Only run this against a development database; review an appropriate migration plan before changing a production database.

Signed-in users can save generated journeys to their profile. The itinerary schema stores each journey's generated plan and preferences; run `npx prisma db push` against your development database after pulling schema changes so the profile can save and display journeys.
