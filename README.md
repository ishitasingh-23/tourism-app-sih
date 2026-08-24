# Milestone — Unified Smart Tourism Platform

A full-stack hackathon prototype tackling the tourism problem statement:
connecting travelers, local businesses (homestays/guides/experiences), and
under-visited destinations, while decongesting overcrowded ones.

## What's built

**Backend (Node + Express)** — `backend/`
- `GET /api/destinations` — 24 destinations across India, filterable (category, state, crowd)
- `GET /api/destinations/:id` — destination detail + its local vendors
- `GET /api/heatmap` — crowd % + auto-generated "overcrowded → offbeat alternative" pairings
- `GET /api/stats` — live-computed platform numbers (visitors today, travelers redirected,
  revenue to local vendors, avg sustainability) — powers the hero counter and admin dashboard
- `POST /api/itinerary` — **geo-aware** route planner: chains destinations that are actually
  near each other (nearest-neighbor + max-hop-distance), computes real travel segments
  (distance, mode, est. hours) between every stop, and returns hotels + nearby day-trip
  places per stop. Accepts an optional `startDestinationId` so the user controls where the
  route begins, instead of it being a black box.
- `GET /api/vendors` — local vendor marketplace, filterable, now with ratings, review counts,
  "% goes to host," verified-guide badges, and live view counts
- `POST /api/vendors/:id/book` / `GET /api/vendors/:id/dashboard` — booking + vendor-side view
- `POST /api/safety/check-location` — geo-fence check against simulated risk/advisory zones
  (Haversine distance from known caution zones)
- `POST /api/sos` — emergency alert with optional live GPS coordinates, returns helpline numbers
- `GET /api/sos` / `PATCH /api/sos/:id/resolve` — alert log, feeds the admin dashboard

**Frontend (React + Vite + Tailwind v4)** — `frontend/`
- **Discover** (`/`) — hero with original SVG route-map illustration, a live stat strip
  (real numbers, not placeholders), crowd-percentage gauges on every card, ratings/review
  counts, "X viewing now," skeleton loading, designed empty states
- **Map** (`/map`) — every destination on a real Leaflet/OpenStreetMap map (free, no API key),
  pins colored by crowd pressure
- **Plan a Route** (`/planner`) — starting-point picker, day-by-day milestone trail with a
  travel-segment card between every stop (distance/mode/hours), expandable hotels + nearby
  places per stop
- **Local Marketplace** (`/marketplace`) — verified vendor cards with ratings, "% goes to
  host" badges, verified-guide badges, live view counts
- **Safety** (`/safety`) — **the platform's core differentiator**: live location sharing via
  the browser Geolocation API, continuous geo-fence risk-zone checking, SOS with GPS
  coordinates attached, national helpline numbers
- **Tourism Board Dashboard** (`/admin`, linked from footer) — the "other side" of the
  platform: visitor load by state, crowd-level distribution, top-loaded destinations, live
  SOS alert feed, vendor network health — built with Recharts
- **404 page** — designed, on-brand, not a blank crash

Design direction: an Indian highway-milestone / travel-ticket visual motif (route markers,
ticket-stub cards, an original SVG landscape illustration in the hero — no stock photos or
copyrighted imagery) — see `frontend/src/index.css` for the token system.

## Running it locally

**1. Backend**
```bash
cd backend
npm install
npm start
# runs on http://localhost:4000
```

**2. Frontend** (in a second terminal)
```bash
cd frontend
npm install
npm run dev
# runs on http://localhost:5173
```

Open `http://localhost:5173`. The frontend calls the backend at `http://localhost:4000`
by default — override with a `VITE_API_URL` env var if you deploy the backend elsewhere.

## Extending for the real pitch

- Swap the in-memory JSON data for a real DB (MongoDB/Postgres) — schema is already
  shaped for it (see `backend/data/*.json`)
- Swap the rule-based itinerary scorer in `server.js` for an actual LLM call (e.g. Claude)
  for more natural, conversational trip planning
- Add real auth for the vendor dashboard so vendors log in and see only their own bookings
- Add a real maps integration (Mapbox/Google Maps) to the planner for route visualization
- Add multilingual support (i18next) for rural/regional destinations
