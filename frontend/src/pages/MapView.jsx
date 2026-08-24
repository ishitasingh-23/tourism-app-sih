import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Link } from "react-router-dom";
import L from "leaflet";
import { api } from "../api";
import "leaflet/dist/leaflet.css";

const crowdHex = {
  "very low": "#4c6444",
  low: "#4c6444",
  medium: "#d98e2b",
  high: "#a63d2f",
  "very high": "#a63d2f",
};

function milestoneIcon(crowdLevel) {
  const color = crowdHex[crowdLevel] || "#1e4b4b";
  return L.divIcon({
    className: "",
    html: `<div style="
      width:30px;height:30px;border-radius:9999px;
      background:#1e4b4b;border:3px solid ${color};
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 2px 0 rgba(32,29,22,0.35);
    "></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

export default function MapView() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getDestinations()
      .then(setDestinations)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-1">Map view</h1>
      <p className="text-ink/60 mb-2">
        Every destination plotted — marker ring color shows crowd pressure
        (green = low, orange = medium, red = high).
      </p>
      <div className="flex gap-4 text-xs font-mono mb-6">
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-full border-2" style={{ borderColor: "#4c6444" }}></span>
          Low crowd
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-full border-2" style={{ borderColor: "#d98e2b" }}></span>
          Medium
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-full border-2" style={{ borderColor: "#a63d2f" }}></span>
          High crowd
        </span>
      </div>

      {loading && <p className="text-ink/60">Loading map…</p>}
      {error && <p className="text-rust">Couldn't reach the backend: {error}</p>}

      {!loading && !error && (
        <div className="ticket p-1 overflow-hidden" style={{ height: "550px" }}>
          <MapContainer
            center={[22.5, 79]}
            zoom={5}
            scrollWheelZoom={true}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {destinations.map((d) => (
              <Marker key={d.id} position={[d.lat, d.lng]} icon={milestoneIcon(d.crowdLevel)}>
                <Popup>
                  <div className="font-body">
                    <strong>{d.name}</strong>
                    <br />
                    <span className="text-xs">{d.state} · {d.crowdPercent}% capacity ({d.crowdLevel})</span>
                    <br />
                    <span className="text-xs">★ {d.rating} ({d.reviewCount} reviews)</span>
                    <br />
                    <span className="text-xs">{d.tagline}</span>
                    <br />
                    <Link to={`/planner?focus=${d.id}`} className="text-xs underline">
                      Add to route →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
}
