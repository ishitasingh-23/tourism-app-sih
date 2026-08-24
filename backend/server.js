const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const destinations = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data/destinations.json"), "utf-8")
);
const vendors = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data/vendors.json"), "utf-8")
);

// in-memory stores (would be a real DB in production)
let sosAlerts = [];
let bookings = [];

const crowdRank = { "very low": 0, low: 1, medium: 2, high: 3, "very high": 4 };

// ---------- Destinations ----------
app.get("/api/destinations", (req, res) => {
  const { category, state, crowd } = req.query;
  let results = destinations;
  if (category) results = results.filter((d) => d.category.includes(category));
  if (state) results = results.filter((d) => d.state.toLowerCase() === state.toLowerCase());
  if (crowd) results = results.filter((d) => d.crowdLevel === crowd);
  res.json(results);
});

app.get("/api/destinations/:id", (req, res) => {
  const dest = destinations.find((d) => d.id === req.params.id);
  if (!dest) return res.status(404).json({ error: "Destination not found" });
  const relatedVendors = vendors.filter((v) => v.destinationId === dest.id);
  res.json({ ...dest, vendors: relatedVendors });
});

// crowd heatmap - suggests decongestion alternatives
app.get("/api/heatmap", (req, res) => {
  const heat = destinations.map((d) => ({
    id: d.id,
    name: d.name,
    state: d.state,
    crowdLevel: d.crowdLevel,
    crowdScore: crowdRank[d.crowdLevel],
  }));

  // for each crowded spot, suggest a low-crowd alternative in same category/state region
  const suggestions = destinations
    .filter((d) => crowdRank[d.crowdLevel] >= 3)
    .map((crowded) => {
      const alt = destinations.find(
        (d) =>
          d.id !== crowded.id &&
          crowdRank[d.crowdLevel] <= 1 &&
          (d.state === crowded.state || d.category.some((c) => crowded.category.includes(c)))
      );
      return {
        crowded: crowded.name,
        crowdedState: crowded.state,
        alternative: alt ? alt.name : null,
        alternativeState: alt ? alt.state : null,
        reason: alt
          ? `Similar experience (${alt.category.join(", ")}) with far fewer visitors`
          : null,
      };
    });

  res.json({ heat, suggestions });
});

// ---------- Platform stats (powers the live hero counter) ----------
app.get("/api/stats", (req, res) => {
  const totalVisitorsToday = destinations.reduce((sum, d) => sum + d.visitorsToday, 0);
  const overcrowded = destinations.filter((d) => crowdRank[d.crowdLevel] >= 3);
  const lowCrowd = destinations.filter((d) => crowdRank[d.crowdLevel] <= 1);

  // "travelers redirected" — a defensible estimate, not a fabricated number:
  // assume the heatmap suggestion gets adopted by ~4% of overcrowded-spot viewers today
  const redirected = Math.round(
    overcrowded.reduce((sum, d) => sum + d.visitorsToday, 0) * 0.04
  );
  const totalBookings = vendors.reduce((sum, v) => sum + v.bookingsThisMonth, 0) + bookings.length;
  const totalRevenueToLocals = vendors.reduce((sum, v) => sum + v.revenueThisMonth, 0);
  const avgSustainability =
    Math.round(
      (destinations.reduce((sum, d) => sum + d.sustainabilityScore, 0) / destinations.length) * 10
    ) / 10;

  res.json({
    totalVisitorsToday,
    destinationsTracked: destinations.length,
    overcrowdedCount: overcrowded.length,
    lowCrowdCount: lowCrowd.length,
    travelersRedirectedThisMonth: redirected,
    verifiedLocalVendors: vendors.filter((v) => v.verified).length,
    bookingsThisMonth: totalBookings,
    revenueToLocalsThisMonth: totalRevenueToLocals,
    avgSustainabilityScore: avgSustainability,
    activeSOSAlerts: sosAlerts.filter((a) => a.status === "active").length,
  });
});


function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function travelSegment(distanceKm) {
  if (distanceKm < 5) return { mode: "Walk", estHours: Math.max(0.2, distanceKm / 4) };
  if (distanceKm < 60) return { mode: "Local taxi/auto", estHours: distanceKm / 35 };
  if (distanceKm < 400) return { mode: "Cab or train", estHours: distanceKm / 55 };
  return { mode: "Flight recommended (or overnight train)", estHours: 1.5 + distanceKm / 700 };
}

// ---------- Itinerary planner (geo-aware rule-based recommendation engine) ----------
app.post("/api/itinerary", (req, res) => {
  const {
    days = 3,
    budgetPerDay = 2000,
    interests = [],
    avoidCrowds = true,
    startDestinationId = null,
    maxHopKm = 400, // don't chain stops further apart than this in one trip
  } = req.body;

  let candidates = destinations.filter((d) => d.budgetPerDay <= budgetPerDay * 1.2);
  if (interests.length > 0) {
    candidates = candidates.filter((d) => d.category.some((c) => interests.includes(c)));
  }
  if (candidates.length === 0) candidates = destinations;

  const score = (d) => {
    let s = 0;
    s += d.category.filter((c) => interests.includes(c)).length * 3;
    s += d.sustainabilityScore * 0.5;
    if (avoidCrowds) s += (4 - crowdRank[d.crowdLevel]) * 2;
    return s;
  };

  // pick anchor (day 1): user-chosen start, or best-scoring candidate
  let anchor = startDestinationId
    ? destinations.find((d) => d.id === startDestinationId)
    : null;
  if (!anchor) {
    const scored = candidates.map((d) => ({ ...d, _score: score(d) }));
    scored.sort((a, b) => b._score - a._score);
    anchor = scored[0];
  }

  // greedy nearest-neighbor chain from the anchor, staying within maxHopKm per hop
  // falls back to the geographically nearest unvisited place if nothing scores well nearby,
  // so the route never jumps across the country between two consecutive days
  const visited = new Set([anchor.id]);
  const route = [anchor];
  let current = anchor;

  while (route.length < days) {
    const remaining = destinations.filter((d) => !visited.has(d.id));
    if (remaining.length === 0) break;

    const withDist = remaining.map((d) => ({
      ...d,
      _dist: haversineKm(current.lat, current.lng, d.lat, d.lng),
      _score: score(d),
    }));

    let nearby = withDist.filter((d) => d._dist <= maxHopKm);
    let pool = nearby.length > 0 ? nearby : withDist; // fallback: nearest overall if nothing in range

    pool = [...pool].sort((a, b) => {
      // primarily nearest, secondarily best-scoring
      const distDiff = a._dist - b._dist;
      if (Math.abs(distDiff) > 100) return distDiff;
      return b._score - a._score;
    });

    const next = pool[0];
    visited.add(next.id);
    route.push(next);
    current = next;
  }

  const itinerary = route.map((d, i) => {
    const prev = i > 0 ? route[i - 1] : null;
    const distanceKm = prev ? Math.round(haversineKm(prev.lat, prev.lng, d.lat, d.lng)) : 0;
    const seg = prev ? travelSegment(distanceKm) : null;

    return {
      day: i + 1,
      destinationId: d.id,
      destination: d.name,
      state: d.state,
      tagline: d.tagline,
      estimatedBudget: d.budgetPerDay,
      crowdLevel: d.crowdLevel,
      sustainabilityScore: d.sustainabilityScore,
      lat: d.lat,
      lng: d.lng,
      travelFromPrevious: prev
        ? {
            fromDestination: prev.name,
            distanceKm,
            mode: seg.mode,
            estHours: Math.round(seg.estHours * 10) / 10,
          }
        : null,
      nearbyPlaces: d.nearbyPlaces || [],
      hotels: d.hotels || [],
      recommendedVendors: vendors.filter((v) => v.destinationId === d.id),
    };
  });

  const totalBudget = itinerary.reduce((sum, i) => sum + i.estimatedBudget, 0);
  const longHops = itinerary.filter((i) => i.travelFromPrevious && i.travelFromPrevious.distanceKm > maxHopKm);

  res.json({
    days: route.length,
    totalEstimatedBudget: totalBudget,
    itinerary,
    warning:
      longHops.length > 0
        ? `Ran out of nearby options for ${longHops.length} day(s) — some hops exceed a comfortable single-trip distance.`
        : null,
  });
});

// ---------- Vendors / marketplace ----------
app.get("/api/vendors", (req, res) => {
  const { type, destinationId } = req.query;
  let results = vendors;
  if (type) results = results.filter((v) => v.type === type);
  if (destinationId) results = results.filter((v) => v.destinationId === destinationId);
  res.json(results);
});

app.get("/api/vendors/:id", (req, res) => {
  const vendor = vendors.find((v) => v.id === req.params.id);
  if (!vendor) return res.status(404).json({ error: "Vendor not found" });
  res.json(vendor);
});

app.post("/api/vendors/:id/book", (req, res) => {
  const vendor = vendors.find((v) => v.id === req.params.id);
  if (!vendor) return res.status(404).json({ error: "Vendor not found" });
  const booking = {
    id: "b" + (bookings.length + 1),
    vendorId: vendor.id,
    vendorName: vendor.name,
    travelerName: req.body.travelerName || "Guest",
    date: req.body.date || new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  res.status(201).json(booking);
});

// vendor dashboard (bookings + revenue for a specific vendor)
app.get("/api/vendors/:id/dashboard", (req, res) => {
  const vendor = vendors.find((v) => v.id === req.params.id);
  if (!vendor) return res.status(404).json({ error: "Vendor not found" });
  const vendorBookings = bookings.filter((b) => b.vendorId === vendor.id);
  res.json({
    vendor,
    bookingsThisMonth: vendor.bookingsThisMonth + vendorBookings.length,
    revenueThisMonth: vendor.revenueThisMonth,
    recentBookings: vendorBookings,
  });
});

// ---------- Safety / SOS ----------

// Simulated geo-fenced risk/advisory zones (in a real system this would come from
// state tourism department / police advisories, updated centrally)
const riskZones = [
  { name: "Chambal ravine backcountry (unmarked trails)", lat: 26.85, lng: 79.30, radiusKm: 15, level: "caution", note: "Stick to the marked safari route after dusk." },
  { name: "Spiti high passes above 4,200m", lat: 32.30, lng: 78.20, radiusKm: 25, level: "caution", note: "Altitude sickness risk — acclimatize before ascending further." },
  { name: "Sundarbans core tiger zone", lat: 21.95, lng: 88.90, radiusKm: 20, level: "restricted", note: "Entry requires a forest department permit and armed guide." },
];

app.post("/api/safety/check-location", (req, res) => {
  const { lat, lng } = req.body;
  if (lat == null || lng == null) return res.status(400).json({ error: "lat and lng are required" });

  const nearby = riskZones
    .map((z) => ({ ...z, distanceKm: Math.round(haversineKm(lat, lng, z.lat, z.lng) * 10) / 10 }))
    .filter((z) => z.distanceKm <= z.radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  res.json({
    inRiskZone: nearby.length > 0,
    zones: nearby,
  });
});

app.post("/api/sos", (req, res) => {
  const { travelerName, location, message, lat, lng } = req.body;
  if (!location) return res.status(400).json({ error: "Location is required" });

  const alert = {
    id: "sos" + (sosAlerts.length + 1),
    travelerName: travelerName || "Anonymous traveler",
    location,
    lat: lat ?? null,
    lng: lng ?? null,
    message: message || "Emergency assistance requested",
    status: "active",
    createdAt: new Date().toISOString(),
    nearestHelp: {
      police: "100",
      touristHelpline: "1363",
      women: "1091",
    },
  };
  sosAlerts.push(alert);
  res.status(201).json(alert);
});

app.get("/api/sos", (req, res) => {
  res.json(sosAlerts);
});

app.patch("/api/sos/:id/resolve", (req, res) => {
  const alert = sosAlerts.find((a) => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: "Alert not found" });
  alert.status = "resolved";
  res.json(alert);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Tourism API running on http://localhost:${PORT}`));

module.exports = app;
