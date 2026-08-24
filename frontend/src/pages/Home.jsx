import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import CrowdGauge from "../components/CrowdGauge";
import { SkeletonGrid, SkeletonLine } from "../components/Skeleton";

export default function Home() {
  const [destinations, setDestinations] = useState([]);
  const [heatmap, setHeatmap] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    Promise.all([api.getDestinations(), api.getHeatmap(), api.getStats()])
      .then(([dests, heat, s]) => {
        setDestinations(dests);
        setHeatmap(heat);
        setStats(s);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? destinations.filter((d) =>
        [d.name, d.state, d.tagline, ...d.category].some((field) =>
          field.toLowerCase().includes(q)
        )
      )
    : destinations;

  return (
    <div>
      {/* Hero with original route-map illustration */}
      <section className="bg-dusk text-cream border-b-4 border-ochre relative overflow-hidden">
        <svg
          className="absolute inset-0 w-full h-full opacity-25"
          viewBox="0 0 1200 500"
          preserveAspectRatio="xMidYMax slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="1020" cy="90" r="55" fill="#d98e2b" opacity="0.6" />
          <path d="M0,400 L150,240 L300,340 L480,180 L650,320 L820,220 L1000,360 L1200,260 L1200,500 L0,500 Z" fill="#164040" />
          <path d="M0,440 L200,320 L400,410 L600,280 L820,400 L1050,300 L1200,380 L1200,500 L0,500 Z" fill="#123535" />
          <path
            d="M-50,480 C 200,430 350,470 600,440 S 950,400 1250,440"
            stroke="#f0ac52"
            strokeWidth="6"
            strokeDasharray="14 12"
            fill="none"
          />
        </svg>

        <div className="max-w-6xl mx-auto px-5 py-16 relative">
          <div className="grid md:grid-cols-[auto_1fr] gap-8 items-center">
            <div className="hidden md:flex flex-col items-center gap-2">
              <div className="milestone !w-24 !h-24 !text-2xl !leading-tight text-center">
                {stats ? (
                  <span>{stats.travelersRedirectedThisMonth}</span>
                ) : (
                  <span className="text-sm">···</span>
                )}
              </div>
              <div className="route-line !h-16"></div>
              <span className="text-[10px] font-mono uppercase text-ochre-light text-center max-w-[7rem]">
                redirected from crowds this month
              </span>
            </div>
            <div>
              <p className="font-mono uppercase tracking-widest text-ochre-light text-xs mb-3">
                Every destination has a next-stop
              </p>
              <h1 className="font-display text-4xl sm:text-5xl leading-tight mb-4">
                Skip the crowd.<br />Find the milestone nobody marked.
              </h1>
              <p className="text-cream/85 max-w-xl mb-6">
                A route-planning platform that pairs India's overrun landmarks with
                the equally remarkable, criminally underrated places ten
                kilometres off the main road — and puts money directly into the
                hands of the families who run them.
              </p>
              <div className="flex gap-3">
                <Link
                  to="/planner"
                  className="bg-ochre text-ink font-semibold px-5 py-3 rounded-sm hover:bg-ochre-light transition-colors"
                >
                  Plan my route →
                </Link>
                <Link
                  to="/marketplace"
                  className="border border-cream/40 px-5 py-3 rounded-sm hover:bg-dusk-light transition-colors"
                >
                  Browse local stays
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat strip - the "why" with real numbers */}
      <section className="bg-cream border-b border-ink/10">
        <div className="max-w-6xl mx-auto px-5 py-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {!stats ? (
            <>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i}>
                  <SkeletonLine width="w-16" />
                  <div className="mt-2"><SkeletonLine width="w-24" /></div>
                </div>
              ))}
            </>
          ) : (
            <>
              <div>
                <div className="font-display text-2xl text-dusk">{stats.totalVisitorsToday.toLocaleString("en-IN")}</div>
                <div className="text-[11px] text-ink/50 font-mono uppercase">visitors tracked today</div>
              </div>
              <div>
                <div className="font-display text-2xl text-rust">{stats.overcrowdedCount}/{stats.destinationsTracked}</div>
                <div className="text-[11px] text-ink/50 font-mono uppercase">destinations overcrowded</div>
              </div>
              <div>
                <div className="font-display text-2xl text-moss">₹{stats.revenueToLocalsThisMonth.toLocaleString("en-IN")}</div>
                <div className="text-[11px] text-ink/50 font-mono uppercase">paid to local vendors/mo</div>
              </div>
              <div>
                <div className="font-display text-2xl text-dusk">{stats.avgSustainabilityScore}/10</div>
                <div className="text-[11px] text-ink/50 font-mono uppercase">avg sustainability score</div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Search bar */}
      <section className="max-w-6xl mx-auto px-5 pt-8">
        <div className="ticket flex items-center gap-3 px-4 py-3">
          <span className="font-display text-ochre text-lg">⌕</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by place, state, or type — e.g. 'Goa', 'beach', 'offbeat'"
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-ink/40"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-xs font-mono text-ink/50 hover:text-rust"
            >
              clear ✕
            </button>
          )}
        </div>
        {q && (
          <p className="text-xs text-ink/50 mt-2 font-mono">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""} for "{query}"
          </p>
        )}
      </section>

      {/* Decongestion suggestions - swap crowded for offbeat, with real percentages */}
      {!q && heatmap?.suggestions?.some((s) => s.alternative) && (
        <section className="max-w-6xl mx-auto px-5 py-10">
          <h2 className="font-display text-2xl mb-1">Instead of the queue, try this</h2>
          <p className="text-ink/60 text-sm mb-5">
            Live crowd-pressure readings paired with a lower-footfall alternative nearby.
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {heatmap.suggestions
              .filter((s) => s.alternative)
              .map((s, i) => {
                const crowdedDest = destinations.find((d) => d.name === s.crowded);
                const altDest = destinations.find((d) => d.name === s.alternative);
                return (
                  <div key={i} className="ticket p-4">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex-1">
                        <div className="text-xs font-mono uppercase text-rust mb-1">
                          Overcrowded
                        </div>
                        <div className="font-semibold">{s.crowded}</div>
                        <div className="text-xs text-ink/60">{s.crowdedState}</div>
                      </div>
                      <div className="font-display text-2xl text-ochre">→</div>
                      <div className="flex-1">
                        <div className="text-xs font-mono uppercase text-moss mb-1">
                          Try instead
                        </div>
                        <div className="font-semibold">{s.alternative}</div>
                        <div className="text-xs text-ink/60">{s.alternativeState}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {crowdedDest && <CrowdGauge percent={crowdedDest.crowdPercent} />}
                      {altDest && <CrowdGauge percent={altDest.crowdPercent} />}
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* Destination grid */}
      <section className="max-w-6xl mx-auto px-5 py-10">
        <h2 className="font-display text-2xl mb-5">
          {q ? "Search results" : "All destinations"}
        </h2>
        {error && <p className="text-rust">Couldn't reach the backend: {error}</p>}
        {loading && <SkeletonGrid count={6} />}
        {!loading && q && filtered.length === 0 && (
          <div className="border border-dashed border-ink/20 rounded-sm p-10 text-center">
            <p className="font-display text-xl mb-1">No milestones match that</p>
            <p className="text-ink/50 text-sm">
              Try a state name, a place, or a tag like "beach" or "offbeat".
            </p>
          </div>
        )}
        {!loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((d) => (
              <Link
                key={d.id}
                to={`/planner?focus=${d.id}`}
                className="bg-cream border border-ink/10 rounded-sm p-5 hover:border-ochre transition-colors group flex flex-col"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-ink/50">
                    ★ {d.rating} ({d.reviewCount})
                  </span>
                  <span className="text-[10px] font-mono text-ink/40">
                    {d.viewingNow} viewing now
                  </span>
                </div>
                <h3 className="font-display text-xl group-hover:text-dusk">{d.name}</h3>
                <p className="text-xs text-ink/50 mb-2">{d.state}</p>
                <p className="text-sm text-ink/75 mb-3 flex-1">{d.tagline}</p>
                <div className="mb-3">
                  <CrowdGauge percent={d.crowdPercent} />
                </div>
                <p className="font-mono text-xs text-ink/60">
                  ~₹{d.budgetPerDay}/day · best in {d.bestMonths.slice(0, 3).join(", ")}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
