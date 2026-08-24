import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";

const INTEREST_OPTIONS = [
  "offbeat", "nature", "heritage", "beach", "mountains", "adventure", "culture", "nightlife",
];

const modeIcon = {
  "Walk": "🚶",
  "Local taxi/auto": "🛺",
  "Cab or train": "🚕",
  "Flight recommended (or overnight train)": "✈️",
};

const tierLabel = { budget: "Budget", mid: "Mid-range", luxury: "Luxury" };

export default function Planner() {
  const [searchParams] = useSearchParams();
  const focusId = searchParams.get("focus");

  const [destinations, setDestinations] = useState([]);
  const [days, setDays] = useState(3);
  const [budgetPerDay, setBudgetPerDay] = useState(2500);
  const [interests, setInterests] = useState(["offbeat", "nature"]);
  const [avoidCrowds, setAvoidCrowds] = useState(true);
  const [startId, setStartId] = useState(focusId || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    api.getDestinations().then(setDestinations).catch(() => {});
  }, []);

  const toggleInterest = (tag) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleExpand = (day) => {
    setExpanded((prev) => ({ ...prev, [day]: !prev[day] }));
  };

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.planItinerary({
        days,
        budgetPerDay,
        interests,
        avoidCrowds,
        startDestinationId: startId || null,
      });
      setResult(data);
      setExpanded({});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-1">Plan a route</h1>
      <p className="text-ink/60 mb-8">
        Pick a starting point (or let us choose), your budget, and interests —
        we'll chain together destinations that are actually near each other,
        with travel time, hotels, and nearby stops for every day.
      </p>

      <div className="grid lg:grid-cols-[380px_1fr] gap-8">
        {/* Form */}
        <div className="ticket p-6 space-y-6 h-fit">
          <div>
            <label className="text-xs font-mono uppercase text-ink/60 block mb-2">
              Starting point
            </label>
            <select
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-cream text-sm"
            >
              <option value="">Let us pick the best fit</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}, {d.state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-mono uppercase text-ink/60 block mb-2">
              Trip length: {days} day{days > 1 ? "s" : ""}
            </label>
            <input
              type="range"
              min="1"
              max="8"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full accent-dusk"
            />
          </div>

          <div>
            <label className="text-xs font-mono uppercase text-ink/60 block mb-2">
              Budget per day: ₹{budgetPerDay}
            </label>
            <input
              type="range"
              min="1000"
              max="5000"
              step="100"
              value={budgetPerDay}
              onChange={(e) => setBudgetPerDay(Number(e.target.value))}
              className="w-full accent-dusk"
            />
          </div>

          <div>
            <label className="text-xs font-mono uppercase text-ink/60 block mb-2">
              Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleInterest(tag)}
                  className={`text-xs px-3 py-1.5 rounded-sm border transition-colors ${
                    interests.includes(tag)
                      ? "bg-dusk text-cream border-dusk"
                      : "border-ink/20 hover:border-dusk"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={avoidCrowds}
              onChange={(e) => setAvoidCrowds(e.target.checked)}
              className="accent-dusk"
            />
            Prioritize low-crowd destinations
          </label>

          <button
            onClick={generate}
            disabled={loading}
            className="w-full bg-ochre text-ink font-semibold py-3 rounded-sm hover:bg-ochre-light transition-colors disabled:opacity-50"
          >
            {loading ? "Charting route…" : "Generate route"}
          </button>
          {error && <p className="text-rust text-sm">{error}</p>}
        </div>

        {/* Result: route with milestone markers */}
        <div>
          {!result && !loading && (
            <div className="text-ink/50 border border-dashed border-ink/20 rounded-sm p-10 text-center">
              Your route will appear here as a day-by-day milestone trail —
              click any stop to see hotels and nearby places.
            </div>
          )}
          {result && (
            <div>
              <div className="mb-4 font-mono text-sm text-ink/70">
                Estimated total: <span className="text-dusk font-semibold">₹{result.totalEstimatedBudget}</span> across {result.days} days
              </div>
              {result.warning && (
                <div className="ticket border-rust p-3 mb-6 text-sm text-rust">
                  ⚠ {result.warning}
                </div>
              )}
              {result.itinerary.map((stop, i) => (
                <div key={i}>
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="milestone">{stop.day}</div>
                      {i < result.itinerary.length - 1 && <div className="route-line"></div>}
                    </div>
                    <div className="flex-1">
                      <button
                        onClick={() => toggleExpand(stop.day)}
                        className="ticket p-5 mb-2 w-full text-left hover:border-ochre border border-transparent transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3 mb-1">
                          <h3 className="font-display text-xl">{stop.destination}</h3>
                          <span className="text-[10px] font-mono uppercase bg-moss text-cream px-2 py-1 rounded-sm whitespace-nowrap">
                            {stop.crowdLevel} crowd
                          </span>
                        </div>
                        <p className="text-xs text-ink/50 mb-2">{stop.state}</p>
                        <p className="text-sm text-ink/75 mb-3">{stop.tagline}</p>
                        <p className="font-mono text-xs text-ink/60">
                          ~₹{stop.estimatedBudget}/day · sustainability {stop.sustainabilityScore}/10
                        </p>
                        <p className="text-xs text-dusk mt-2 font-medium">
                          {expanded[stop.day] ? "▲ Hide hotels & nearby places" : "▼ Show hotels & nearby places"}
                        </p>
                      </button>

                      {expanded[stop.day] && (
                        <div className="ticket p-5 mb-2 grid sm:grid-cols-2 gap-5">
                          <div>
                            <p className="text-xs font-mono uppercase text-ink/50 mb-2">
                              Where to stay
                            </p>
                            {stop.hotels.length === 0 && (
                              <p className="text-sm text-ink/50">No listed hotels yet.</p>
                            )}
                            {stop.hotels.map((h, hi) => (
                              <div key={hi} className="text-sm mb-2">
                                <span className="font-medium">{h.name}</span>
                                <br />
                                <span className="text-ink/50 text-xs">
                                  {tierLabel[h.tier]} · ₹{h.pricePerNight}/night
                                </span>
                              </div>
                            ))}
                            {stop.recommendedVendors.length > 0 && (
                              <>
                                <p className="text-xs font-mono uppercase text-ink/50 mt-3 mb-2">
                                  Verified local stay
                                </p>
                                {stop.recommendedVendors.map((v) => (
                                  <div key={v.id} className="text-sm mb-1">
                                    <span className="font-medium">{v.name}</span>{" "}
                                    <span className="text-ink/50 text-xs">— {v.priceRange}</span>
                                  </div>
                                ))}
                              </>
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-mono uppercase text-ink/50 mb-2">
                              Nearby places
                            </p>
                            {stop.nearbyPlaces.length === 0 && (
                              <p className="text-sm text-ink/50">Nothing listed nearby yet.</p>
                            )}
                            {stop.nearbyPlaces.map((p, pi) => (
                              <div key={pi} className="text-sm mb-2">
                                <span className="font-medium">{p.name}</span>{" "}
                                <span className="text-ink/50 text-xs">({p.distanceKm}km)</span>
                                <br />
                                <span className="text-ink/60 text-xs">{p.description}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {i < result.itinerary.length - 1 && result.itinerary[i + 1].travelFromPrevious && (
                    <div className="flex gap-4 mb-2">
                      <div className="w-[3.25rem] flex justify-center">
                        <div className="route-line !h-full"></div>
                      </div>
                      <div className="flex-1 -mt-1 mb-1">
                        <div className="inline-flex items-center gap-2 bg-cream border border-dashed border-ink/20 rounded-sm px-3 py-1.5 text-xs font-mono text-ink/70">
                          <span>{modeIcon[result.itinerary[i + 1].travelFromPrevious.mode] || "➡"}</span>
                          <span>{result.itinerary[i + 1].travelFromPrevious.distanceKm}km</span>
                          <span>·</span>
                          <span>{result.itinerary[i + 1].travelFromPrevious.mode}</span>
                          <span>·</span>
                          <span>~{result.itinerary[i + 1].travelFromPrevious.estHours}h</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
