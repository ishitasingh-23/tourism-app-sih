import { useEffect, useRef, useState } from "react";
import { api } from "../api";

export default function Safety() {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [alert, setAlert] = useState(null);
  const [error, setError] = useState(null);

  const [sharing, setSharing] = useState(false);
  const [coords, setCoords] = useState(null);
  const [geoError, setGeoError] = useState(null);
  const [riskCheck, setRiskCheck] = useState(null);
  const watchIdRef = useRef(null);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    };
  }, []);

  const startSharing = () => {
    if (!("geolocation" in navigator)) {
      setGeoError("This browser doesn't support location sharing.");
      return;
    }
    setGeoError(null);
    setSharing(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setCoords({ lat: latitude, lng: longitude, accuracy: Math.round(accuracy) });
        api
          .checkLocationSafety({ lat: latitude, lng: longitude })
          .then(setRiskCheck)
          .catch(() => {});
      },
      (err) => {
        setGeoError(err.message || "Couldn't get your location — check browser permissions.");
        setSharing(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );
  };

  const stopSharing = () => {
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    watchIdRef.current = null;
    setSharing(false);
  };

  const sendSOS = async () => {
    if (!location.trim() && !coords) {
      setError("Please share your location, or type a nearest landmark.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await api.sendSOS({
        travelerName: name,
        location: location.trim() || `GPS ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
        message,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      setAlert(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-1">Safety & assistance</h1>
      <p className="text-ink/60 mb-8">
        Live location sharing, zone-based risk alerts, and a direct emergency
        line — plus the national helplines that work anywhere in India.
      </p>

      {/* Live location sharing */}
      <div className="ticket p-6 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl">Live location sharing</h2>
          <span
            className={`text-[10px] font-mono uppercase px-2 py-1 rounded-sm ${
              sharing ? "bg-moss text-cream" : "bg-ink/10 text-ink/50"
            }`}
          >
            {sharing ? "● Live" : "Off"}
          </span>
        </div>
        <p className="text-sm text-ink/70 mb-4">
          Turn this on and we'll continuously check your position against known
          risk zones (restricted forest areas, high-altitude passes, unmarked
          backcountry) — so you get an alert before you wander somewhere risky,
          not after.
        </p>

        {!sharing ? (
          <button
            onClick={startSharing}
            className="bg-dusk text-cream font-semibold px-5 py-2.5 rounded-sm hover:bg-dusk-light transition-colors text-sm"
          >
            Start sharing my location
          </button>
        ) : (
          <button
            onClick={stopSharing}
            className="border border-rust text-rust font-semibold px-5 py-2.5 rounded-sm hover:bg-rust hover:text-cream transition-colors text-sm"
          >
            Stop sharing
          </button>
        )}

        {geoError && <p className="text-rust text-sm mt-3">{geoError}</p>}

        {coords && (
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="bg-paper rounded-sm p-2">
              <div className="font-mono text-sm">{coords.lat.toFixed(4)}</div>
              <div className="text-[10px] text-ink/50">latitude</div>
            </div>
            <div className="bg-paper rounded-sm p-2">
              <div className="font-mono text-sm">{coords.lng.toFixed(4)}</div>
              <div className="text-[10px] text-ink/50">longitude</div>
            </div>
            <div className="bg-paper rounded-sm p-2">
              <div className="font-mono text-sm">±{coords.accuracy}m</div>
              <div className="text-[10px] text-ink/50">accuracy</div>
            </div>
          </div>
        )}

        {riskCheck?.inRiskZone && (
          <div className="mt-4 border border-rust bg-rust/10 rounded-sm p-4">
            <p className="text-xs font-mono uppercase text-rust mb-2">⚠ Zone advisory</p>
            {riskCheck.zones.map((z, i) => (
              <div key={i} className="text-sm mb-2 last:mb-0">
                <span className="font-medium">{z.name}</span>{" "}
                <span className="text-ink/50 text-xs">
                  ({z.distanceKm}km · {z.level})
                </span>
                <br />
                <span className="text-ink/70 text-xs">{z.note}</span>
              </div>
            ))}
          </div>
        )}
        {sharing && coords && !riskCheck?.inRiskZone && (
          <div className="mt-4 text-xs font-mono text-moss">
            ✓ No advisory zones near your current position.
          </div>
        )}
      </div>

      {/* SOS */}
      {alert ? (
        <div className="ticket border-rust p-6">
          <p className="font-mono text-xs uppercase text-rust mb-2">Alert sent</p>
          <h2 className="font-display text-2xl mb-3">Your alert has been logged</h2>
          <p className="text-sm mb-4">
            Location on file: <span className="font-medium">{alert.location}</span>.
            Call these numbers directly for the fastest response:
          </p>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-cream border border-ink/10 rounded-sm p-3">
              <div className="font-display text-2xl">{alert.nearestHelp.police}</div>
              <div className="text-xs text-ink/60">Police</div>
            </div>
            <div className="bg-cream border border-ink/10 rounded-sm p-3">
              <div className="font-display text-2xl">{alert.nearestHelp.touristHelpline}</div>
              <div className="text-xs text-ink/60">Tourist Helpline</div>
            </div>
            <div className="bg-cream border border-ink/10 rounded-sm p-3">
              <div className="font-display text-2xl">{alert.nearestHelp.women}</div>
              <div className="text-xs text-ink/60">Women's Helpline</div>
            </div>
          </div>
          <button
            onClick={() => setAlert(null)}
            className="mt-5 text-sm text-dusk underline"
          >
            Log a new alert
          </button>
        </div>
      ) : (
        <div className="ticket p-6">
          <h2 className="font-display text-xl mb-4">Send an SOS</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-mono uppercase text-ink/60 block mb-1">
                Your name (optional)
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-cream"
                placeholder="So local responders know who's calling"
              />
            </div>
            <div>
              <label className="text-xs font-mono uppercase text-ink/60 block mb-1">
                {coords ? "Location (auto-filled from live sharing)" : "Nearest landmark *"}
              </label>
              <input
                value={coords ? `GPS ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}` : location}
                onChange={(e) => setLocation(e.target.value)}
                disabled={!!coords}
                className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-cream disabled:opacity-60"
                placeholder="e.g. Hampi bus stand, near the Virupaksha temple gate"
              />
            </div>
            <div>
              <label className="text-xs font-mono uppercase text-ink/60 block mb-1">
                What's happening (optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full border border-ink/20 rounded-sm px-3 py-2 bg-cream"
                placeholder="Brief description — this stays with your alert"
              />
            </div>
            {error && <p className="text-rust text-sm">{error}</p>}
            <button
              onClick={sendSOS}
              disabled={sending}
              className="w-full bg-rust text-cream font-display text-lg py-4 rounded-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {sending ? "Sending…" : "SOS — Send Alert"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-10 grid sm:grid-cols-3 gap-4 text-center">
        <div className="bg-cream border border-ink/10 rounded-sm p-4">
          <div className="font-display text-3xl text-dusk">100</div>
          <div className="text-xs text-ink/60 mt-1">Police (all India)</div>
        </div>
        <div className="bg-cream border border-ink/10 rounded-sm p-4">
          <div className="font-display text-3xl text-dusk">1363</div>
          <div className="text-xs text-ink/60 mt-1">Tourist Helpline (Incredible India)</div>
        </div>
        <div className="bg-cream border border-ink/10 rounded-sm p-4">
          <div className="font-display text-3xl text-dusk">1091</div>
          <div className="text-xs text-ink/60 mt-1">Women's Helpline</div>
        </div>
      </div>

      <p className="text-xs text-ink/40 mt-6 font-mono">
        Location is only used to check advisory zones and attach to an SOS you
        send yourself — it's never shared with anyone until you press "Send Alert."
      </p>
    </div>
  );
}
