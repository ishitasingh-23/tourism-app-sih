import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { api } from "../api";
import { SkeletonLine } from "../components/Skeleton";

const CROWD_COLORS = {
  "very low": "#4c6444", low: "#6b8a5f", medium: "#d98e2b", high: "#c4602f", "very high": "#a63d2f",
};

export default function Admin() {
  const [destinations, setDestinations] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [stats, setStats] = useState(null);
  const [sos, setSOS] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getDestinations(),
      api.getVendors(),
      api.getStats(),
      fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + "/api/sos").then((r) => r.json()),
    ])
      .then(([d, v, s, sosData]) => {
        setDestinations(d);
        setVendors(v);
        setStats(s);
        setSOS(sosData);
      })
      .finally(() => setLoading(false));
  }, []);

  // visitors by state, aggregated
  const byState = {};
  destinations.forEach((d) => {
    byState[d.state] = (byState[d.state] || 0) + d.visitorsToday;
  });
  const stateChartData = Object.entries(byState)
    .map(([state, visitors]) => ({ state, visitors }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 8);

  // crowd level distribution
  const crowdCounts = {};
  destinations.forEach((d) => {
    crowdCounts[d.crowdLevel] = (crowdCounts[d.crowdLevel] || 0) + 1;
  });
  const crowdPieData = Object.entries(crowdCounts).map(([level, count]) => ({ name: level, value: count }));

  // top destinations by visitor load
  const topLoaded = [...destinations].sort((a, b) => b.visitorsToday - a.visitorsToday).slice(0, 6);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <div className="flex items-center justify-between mb-1">
        <h1 className="font-display text-3xl">Tourism Board Dashboard</h1>
        <span className="text-[10px] font-mono uppercase bg-dusk text-cream px-2 py-1 rounded-sm">
          Admin view
        </span>
      </div>
      <p className="text-ink/60 mb-8">
        Aggregate visitor load, crowd distribution, and safety alerts across
        every tracked destination — the operational side of the platform.
      </p>

      {loading ? (
        <div className="space-y-4">
          <SkeletonLine width="w-full" />
          <SkeletonLine width="w-5/6" />
          <SkeletonLine width="w-2/3" />
        </div>
      ) : (
        <>
          {/* KPI row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="ticket p-4">
              <div className="font-display text-2xl text-dusk">{stats.totalVisitorsToday.toLocaleString("en-IN")}</div>
              <div className="text-[11px] text-ink/50 font-mono uppercase">visitors today</div>
            </div>
            <div className="ticket p-4">
              <div className="font-display text-2xl text-rust">{stats.overcrowdedCount}</div>
              <div className="text-[11px] text-ink/50 font-mono uppercase">sites overcrowded</div>
            </div>
            <div className="ticket p-4">
              <div className="font-display text-2xl text-moss">₹{(stats.revenueToLocalsThisMonth / 1000).toFixed(0)}K</div>
              <div className="text-[11px] text-ink/50 font-mono uppercase">to local vendors/mo</div>
            </div>
            <div className="ticket p-4">
              <div className="font-display text-2xl text-rust">{sos.filter((a) => a.status === "active").length}</div>
              <div className="text-[11px] text-ink/50 font-mono uppercase">active SOS alerts</div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Visitor load by state */}
            <div className="ticket p-5">
              <h2 className="font-display text-lg mb-4">Visitor load by state (today)</h2>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={stateChartData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#20201810" />
                  <XAxis type="number" tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} />
                  <YAxis dataKey="state" type="category" width={100} tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} />
                  <Tooltip contentStyle={{ fontFamily: "Work Sans", fontSize: 12 }} />
                  <Bar dataKey="visitors" fill="#1e4b4b" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Crowd level distribution */}
            <div className="ticket p-5">
              <h2 className="font-display text-lg mb-4">Crowd level distribution</h2>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={crowdPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={(entry) => `${entry.name} (${entry.value})`}
                  >
                    {crowdPieData.map((entry, i) => (
                      <Cell key={i} fill={CROWD_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontFamily: "Work Sans", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Top loaded destinations */}
            <div className="ticket p-5">
              <h2 className="font-display text-lg mb-4">Highest visitor load right now</h2>
              {topLoaded.map((d) => (
                <div key={d.id} className="flex items-center justify-between py-2 border-b border-ink/10 last:border-0">
                  <div>
                    <div className="font-medium text-sm">{d.name}</div>
                    <div className="text-xs text-ink/50">{d.state}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-sm">{d.visitorsToday}</div>
                    <div className="text-[10px] text-ink/40">{d.crowdPercent}% capacity</div>
                  </div>
                </div>
              ))}
            </div>

            {/* SOS log */}
            <div className="ticket p-5">
              <h2 className="font-display text-lg mb-4">Recent SOS alerts</h2>
              {sos.length === 0 && (
                <p className="text-sm text-ink/50">No alerts logged yet — this feed updates live as travelers use the Safety tab.</p>
              )}
              {sos.slice().reverse().map((a) => (
                <div key={a.id} className="py-2 border-b border-ink/10 last:border-0">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{a.travelerName}</span>
                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-sm ${a.status === "active" ? "bg-rust text-cream" : "bg-moss text-cream"}`}>
                      {a.status}
                    </span>
                  </div>
                  <div className="text-xs text-ink/60">{a.location}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 ticket p-5">
            <h2 className="font-display text-lg mb-2">Vendor network health</h2>
            <p className="text-sm text-ink/70">
              {vendors.filter((v) => v.verified).length} verified vendors across{" "}
              {new Set(vendors.map((v) => v.destinationId)).size} destinations,{" "}
              generating ₹{stats.revenueToLocalsThisMonth.toLocaleString("en-IN")} for
              local families this month — {stats.avgSustainabilityScore}/10 average
              sustainability score across the network.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
