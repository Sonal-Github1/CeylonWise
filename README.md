# 🇱🇰 CeylonWise — Smart Tourist Destination & Route Planner

CeylonWise helps travelers discover Sri Lanka, generate personalized itineraries,
and view planned journeys on an interactive map.

## Key features

- **AI itinerary planner:** Uses the travel request, travel styles, group size,
  budget, trip duration, transport mode, starting point, final destination, and
  mandatory waypoints to generate a day-by-day Sri Lankan itinerary.
- **Interactive route map:** Displays the ordered route and estimated road
  distance and duration. The map uses Leaflet with OpenStreetMap tiles and is
  **locked by default** to prevent accidental gestures. Select **Unlock map** to
  pan, zoom, and interact with map pins; select **Lock map** to disable map
  interactions again.
- **Local weather:** Shows Open-Meteo forecasts for the user's location and
  itinerary stops.
- **Trip budget:** Restores saved AI cost breakdowns. Routes without stored
  costs show a clearly labeled rough estimate based on budget tier, group size,
  duration, and transport mode; it is not a live quote. Destination catalog
  previews do not show synthetic cost estimates.
- **Opt-in current location:** Signed-in users can choose **Use my location**.
  After browser permission is granted, the detected place fills an empty
  starting-point field. Location is not saved to the user's profile.
- **Accounts and profiles:** Email/password registration and sign-in, saved
  itineraries, favorites, and previous trips.
- **Travel discovery:** Destination listings, trending places, travel tips,
  and cultural information.
- **Privacy information:** A privacy policy dialog is available from the
  site footer.

## Route and map behavior

The AI selects and orders itinerary destinations from the user's preferences.
The map follows this sequence: starting point, user-entered waypoints,
AI-recommended destinations in their returned order, then the optional final
destination. Stops are not automatically reordered to find the shortest
itinerary.

Place names are geocoded using OpenStreetMap Nominatim. Route geometry and
distance/time estimates use OSRM road routing; bicycle mode uses the
OpenStreetMap bicycle router. Bus and train route metrics are road estimates,
not transit schedules.

See [`backend/route_determination_logic.txt`](backend/route_determination_logic.txt)
for a fuller description of how user inputs become a map route.

## Tech stack and services

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS, and Lucide
  React
- **Backend:** Python and FastAPI
- **Itinerary generation:** Groq API
- **Database and ORM:** PostgreSQL and Prisma
- **Maps and routing:** Leaflet, OpenStreetMap, Nominatim, and OSRM
- **Weather:** Open-Meteo

## Getting started

### Prerequisites

- Node.js and npm
- Python and pip
- A PostgreSQL database
- A Groq API key for AI itinerary generation

### Configure environment variables

Create `frontend/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/ceylonwise?schema=public"
AUTH_SECRET="replace-with-a-random-secret-at-least-32-characters-long"
```

Create `backend/.env`:

```env
GROQ_API_KEY="your-groq-api-key"
# Optional; defaults to openai/gpt-oss-120b
GROQ_MODEL="openai/gpt-oss-120b"
```

Do not commit `.env` files or real credentials.

### Start the backend

In a terminal from the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

```bash
# Windows
.venv\Scripts\activate

# macOS/Linux
source .venv/bin/activate
```

Then install dependencies and start FastAPI:

```bash
pip install -r requirements.txt
python main.py
```

The backend listens on `http://localhost:8000`.

### Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Keep both servers running
to generate itineraries. The Prisma command applies the schema to the
development database; review an appropriate migration plan before using it
against production.

## Project architecture

```text
CeylonWise/
├── backend/
│   ├── models/             # Request and response models
│   ├── routers/            # FastAPI endpoints
│   ├── services/           # AI itinerary generation and supporting services
│   └── main.py             # FastAPI application
├── frontend/
│   ├── app/
│   │   ├── api/            # Next.js API routes
│   │   ├── auth/           # Registration and sign-in
│   │   ├── components/     # Navbar, map, and shared UI
│   │   ├── destinations/  # Destination listings
│   │   ├── Trendings/      # Trending destinations
│   │   ├── travel-tips/    # Travel advice
│   │   ├── user/           # User profile and saved travel data
│   │   ├── page.tsx        # Homepage and itinerary planner
│   │   └── globals.css     # Global styles
│   ├── lib/                # Authentication, database, and shared helpers
│   └── public/             # Static assets
└── prisma/
    └── schema.prisma       # PostgreSQL data model
```
