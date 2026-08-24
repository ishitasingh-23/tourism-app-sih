const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getDestinations: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/destinations${qs ? `?${qs}` : ""}`);
  },
  getDestination: (id) => request(`/api/destinations/${id}`),
  getHeatmap: () => request(`/api/heatmap`),
  planItinerary: (payload) =>
    request(`/api/itinerary`, { method: "POST", body: JSON.stringify(payload) }),
  getVendors: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/vendors${qs ? `?${qs}` : ""}`);
  },
  getVendor: (id) => request(`/api/vendors/${id}`),
  bookVendor: (id, payload) =>
    request(`/api/vendors/${id}/book`, { method: "POST", body: JSON.stringify(payload) }),
  getVendorDashboard: (id) => request(`/api/vendors/${id}/dashboard`),
  getStats: () => request(`/api/stats`),
  checkLocationSafety: (payload) =>
    request(`/api/safety/check-location`, { method: "POST", body: JSON.stringify(payload) }),
  sendSOS: (payload) => request(`/api/sos`, { method: "POST", body: JSON.stringify(payload) }),
};
