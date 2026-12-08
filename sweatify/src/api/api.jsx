
import { TOKEN_KEY } from "../context/AuthContext";

const BASE_URL = "/api";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// One function that every API call goes through.
async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  // Send the saved token with every request, except login/register.
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && !path.startsWith("/auth/")) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch only throws when the server cannot be reached at all
    throw new ApiError("Cannot reach the server. Is the backend running?", 0);
  }

  // Read the body as text first, so empty answers (like 204) do not crash.
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  // fetch does NOT throw on 400/401/404/500, so we check it ourselves.
  // The backend sends errors like { "message": "..." }.
  if (!response.ok) {
    throw new ApiError(
      (data && data.message) || `Request failed (status ${response.status})`,
      response.status,
    );
  }
  return data;
}

// ---------- Step 2: Login and Sign Up ----------

// The token may be called token / accessToken / jwt. Add your backend's name here if needed.
function extractToken(data) {
  return (data && (data.token || data.accessToken || data.jwt)) || null;
}

// POST /api/auth/login  -> returns the token string
export async function loginRequest(email, password) {
  const data = await request("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  const token = extractToken(data);
  if (!token)
    throw new ApiError("Login worked, but the server did not send a token.", 0);
  return token;
}

// POST /api/auth/register  -> returns a token if the backend logs the user in
// straight away, otherwise null (then we send the user to the login page).
export async function registerRequest({ name, email, phone, password }) {
  // TODO: confirm with your backend teammate that the field is called "phone"
  const data = await request("/auth/register", {
    method: "POST",
    body: { name, email, phone, password },
  });
  return extractToken(data);
}

// ---------- Step 3: Browse and search courts ----------

export const getSports = () => request("/sports");

// GET /api/courts?sport=Badminton   (no sport = all courts)
export const getCourts = (sport) =>
  request(sport ? `/courts?sport=${encodeURIComponent(sport)}` : "/courts");

// GET /api/courts/search?name=gor
export const searchCourts = (name) =>
  request(`/courts/search?name=${encodeURIComponent(name)}`);

// ---------- Step 4: Booking ----------

export const getCourt = (id) => request(`/courts/${id}`);

export const getAvailability = (id, date) =>
  request(`/courts/${id}/availability?date=${date}`);

export const getQuote = (courtId, durationHours) =>
  request(
    `/bookings/quote?courtId=${encodeURIComponent(courtId)}&durationHours=${durationHours}`,
  );

export const getPaymentMethods = () => request("/payment-methods");

// TODO: confirm the body fields of POST /api/bookings with your backend teammate
export const createBooking = ({ courtId, date, startTime, durationHours }) =>
  request("/bookings", {
    method: "POST",
    body: { courtId, date, startTime, durationHours },
  });

// TODO: confirm the body fields of POST /api/payments with your backend teammate
export const createPayment = ({ bookingId, method }) =>
  request("/payments", { method: "POST", body: { bookingId, method } });

// ---------- Mappers: backend JSON -> what the pages use ----------

// Some backends send a plain list, others send { content: [...] } (Spring "Page").
export function toList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.content)) return data.content;
  if (data && Array.isArray(data.items)) return data.items;
  return [];
}

// value = what we put in the URL / send to the API, label = what the user sees
export function mapSport(s) {
  if (typeof s === "string") return { value: s, label: s };
  const name = s.name || s.label || String(s.id);
  return { value: name, label: name };
}

export function mapCourt(c) {
  return {
    id: c.id,
    name: c.name,
    sport: c.sport && typeof c.sport === "object" ? c.sport.name : c.sport,
    location: c.location || c.address || c.city || "",
    pricePerHour: c.pricePerHour ?? c.price_per_hour ?? c.price ?? null,
    image: c.imageUrl || c.image || c.photoUrl || "",
    rating: c.rating ?? null, // only shown when the API sends it
  };
}

// "08:00:00" -> "08:00"
function shortTime(t) {
  return t ? String(t).slice(0, 5) : "";
}

export function mapSlots(data) {
  const list = Array.isArray(data)
    ? data
    : (data && (data.slots || data.availableSlots)) || [];
  return list.map((s) => {
    if (typeof s === "string") {
      return { value: s, label: shortTime(s), available: true };
    }
    const start = s.startTime ?? s.start ?? s.time;
    const end = s.endTime ?? s.end;
    return {
      value: start,
      label: end ? `${shortTime(start)} - ${shortTime(end)}` : shortTime(start),
      available: s.available ?? s.isAvailable ?? true,
    };
  });
}

export function mapQuote(q) {
  if (!q) return null;
  return {
    pricePerHour: q.pricePerHour ?? q.hourlyPrice ?? null,
    durationHours: q.durationHours ?? q.duration ?? null,
    total: q.totalPrice ?? q.total ?? null,
  };
}

export function mapPaymentMethod(m) {
  if (typeof m === "string") return { value: m, label: m };
  return {
    value: m.code || m.id || m.name,
    label: m.name || m.label || m.code,
  };
}
