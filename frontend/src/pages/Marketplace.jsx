import { useEffect, useState } from "react";
import { api } from "../api";
import { SkeletonGrid } from "../components/Skeleton";

const TYPES = ["all", "homestay", "guide", "experience"];

export default function Marketplace() {
  const [vendors, setVendors] = useState([]);
  const [type, setType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [bookingFor, setBookingFor] = useState(null);
  const [name, setName] = useState("");
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .getVendors(type === "all" ? {} : { type })
      .then(setVendors)
      .finally(() => setLoading(false));
  }, [type]);

  const handleBook = async (vendor) => {
    const booking = await api.bookVendor(vendor.id, { travelerName: name || "Guest" });
    setConfirmed({ vendor, booking });
    setBookingFor(null);
    setName("");
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-1">Local marketplace</h1>
      <p className="text-ink/60 mb-6">
        Verified homestays, guides, and experiences run directly by local
        families — no aggregator markup, no anonymous listings.
      </p>

      <div className="flex gap-2 mb-8">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`text-sm px-4 py-2 rounded-sm border capitalize ${
              type === t
                ? "bg-dusk text-cream border-dusk"
                : "border-ink/20 hover:border-dusk"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {confirmed && (
        <div className="ticket p-4 mb-6 border-moss">
          <p className="font-mono text-xs uppercase text-moss mb-1">Booking confirmed</p>
          <p>
            {confirmed.booking.travelerName}, you're booked with{" "}
            <span className="font-semibold">{confirmed.vendor.name}</span>. They'll
            reach out at {confirmed.vendor.contact} to confirm dates.
          </p>
        </div>
      )}

      {loading && <SkeletonGrid count={4} />}

      {!loading && vendors.length === 0 && (
        <div className="border border-dashed border-ink/20 rounded-sm p-10 text-center">
          <p className="font-display text-xl mb-1">No vendors in this category yet</p>
          <p className="text-ink/50 text-sm">Try a different filter above.</p>
        </div>
      )}

      {!loading && (
        <div className="grid sm:grid-cols-2 gap-6">
          {vendors.map((v) => (
            <div key={v.id} className="ticket p-5">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase bg-dusk text-cream px-2 py-1 rounded-sm">
                    {v.type}
                  </span>
                  {v.verifiedGuide && (
                    <span className="text-[10px] font-mono uppercase bg-moss text-cream px-2 py-1 rounded-sm">
                      ✓ Verified guide
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs text-ink/60">
                  ★ {v.rating} ({v.reviewCount})
                </span>
              </div>
              <h3 className="font-display text-xl mb-1">{v.name}</h3>
              <p className="text-sm text-ink/75 mb-3">{v.description}</p>

              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] font-mono uppercase bg-ochre/20 text-ochre px-2 py-1 rounded-sm border border-ochre/40">
                  {v.percentToHost}% goes directly to host
                </span>
              </div>

              <div className="flex items-center justify-between mb-4">
                <p className="font-mono text-sm text-dusk">{v.priceRange}</p>
                <p className="text-[10px] font-mono text-ink/40">
                  {v.viewedToday} people viewed this today
                </p>
              </div>

              {bookingFor === v.id ? (
                <div className="flex gap-2">
                  <input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="flex-1 border border-ink/20 rounded-sm px-3 py-2 text-sm bg-cream"
                  />
                  <button
                    onClick={() => handleBook(v)}
                    className="bg-ochre text-ink text-sm font-semibold px-4 py-2 rounded-sm hover:bg-ochre-light"
                  >
                    Confirm
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setBookingFor(v.id)}
                  className="text-sm font-semibold text-dusk border border-dusk px-4 py-2 rounded-sm hover:bg-dusk hover:text-cream transition-colors"
                >
                  Request booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-12 border-t border-ink/10 pt-6 text-sm text-ink/60">
        Run a homestay, guide service, or local experience?{" "}
        <span className="text-dusk font-medium">
          The vendor dashboard (bookings, revenue, verification) is built into
          the backend — ask to see it demoed.
        </span>
      </div>
    </div>
  );
}
