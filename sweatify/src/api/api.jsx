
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

function requireAccessToken(data) {
  if (!data || !data.accessToken) {
    throw new ApiError("The server did not return an access token.", 0);
  }
  return data;
}

// POST /api/auth/login -> returns accessToken, tokenType, expiresIn, and user.
export async function loginRequest(email, password) {
  const data = await request("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  return requireAccessToken(data);
}

// POST /api/auth/register -> returns accessToken, tokenType, expiresIn, and user.
export async function registerRequest({
  email,
  password,
  firstName,
  lastName,
  phone,
  homeCity,
}) {
  const data = await request("/auth/register", {
    method: "POST",
    body: {
      email,
      password,
      ...(firstName ? { firstName } : {}),
      ...(lastName ? { lastName } : {}),
      ...(phone ? { phone } : {}),
      ...(homeCity ? { homeCity } : {}),
    },
  });
  return requireAccessToken(data);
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
export const createBooking = ({
  courtId,
  userId,
  bookingDate,
  startTime,
  durationMinutes,
}) =>
  request("/bookings", {
    method: "POST",
    body: {
      courtId,
      userId,
      bookingDate,
      startTime,
      durationMinutes,
    },
  });

// TODO: confirm the body fields of POST /api/payments with your backend teammate
export const createPayment = ({ bookingId, method }) =>
  request("/payments", { method: "POST", body: { bookingId, method } });

// ---------- Step 5: Payment Confirmation ----------

export const getBooking = (id) => request(`/bookings/${id}`);

export const getPayment = (id) => request(`/payments/${id}`);

// ---------- Step 6: Profile and My Bookings ----------

export const getMe = () => request("/users/me");

export const updateMe = ({ name, email, phone }) => {
  if (!email || !email.trim()) {
    throw new ApiError("Email is required to update your profile.", 400);
  }
  return request("/users/me", {
    method: "PUT",
    body: { name, email: email.trim(), phone },
  });
};

export const getMyBookings = async () => {
  const bookings = toList(
    await request("/users/me/bookings")
  );

  // Retrieve the payment record for each booking.
  const bookingsWithPayments = await Promise.all(
    bookings.map(async (booking) => {
      try {
        const payment = await request(
          `/payments/booking/${booking.id}`
        );

        return {
          ...booking,
          payment,
        };
      } catch (error) {
        // A booking might not have a payment yet.
        if (error.status === 404) {
          return {
            ...booking,
            payment: null,
          };
        }

        throw error;
      }
    })
  );

  return bookingsWithPayments;
};

export const cancelBooking = (id) =>
  request(`/bookings/${id}/status`, {
    method: "PUT",
    body: { status: "CANCELLED" },
  });

  // ---------- Step 7: Admin - Manage Courts ----------

export const createCourt = (payload) =>
  request("/courts", {
    method: "POST",
    body: payload,
  });

export const updateCourt = (id, payload) =>
  request(`/courts/${id}`, {
    method: "PUT",
    body: payload,
  });

export const deleteCourt = (id) =>
  request(`/courts/${id}`, {
    method: "DELETE",
  });

  // ---------- Phase 2A & 2B: Communities & Admin Communities ----------

export const getCommunities = (sport) =>
  request(
    sport ? `/communities?sport=${encodeURIComponent(sport)}` : "/communities"
  );

export const getCommunityStats = () => request("/communities/stats");

export const getCommunity = (id) => request(`/communities/${id}`);

export const getCommunityNextEvent = (id) =>
  request(`/communities/${id}/events/next`);

export const joinCommunity = (id, userId) => {
  if (userId === null || userId === undefined || String(userId).trim() === "") {
    throw new ApiError("Could not identify the signed-in user.", 0);
  }
  return request(
    `/communities/${id}/members?userId=${encodeURIComponent(userId)}`,
    { method: "POST" },
  );
};

export const leaveCommunity = (id) =>
  request(`/communities/${id}/members/me`, { method: "DELETE" });

export const getCommunityMembers = (id) =>
  request(`/communities/${id}/members`);

export const createCommunity = (payload) =>
  request("/communities", {
    method: "POST",
    body: payload,
  });

export const deleteCommunity = (id) =>
  request(`/communities/${id}`, {
    method: "DELETE",
  });

// ---------- Phase 2C: About & Contact ----------

export const getTeamMembers = () => request("/team-members");

export const getContactSubjects = () => request("/contact/subjects");

export const sendContactMessage = (payload) =>
  request("/contact/messages", {
    method: "POST",
    body: payload,
  });


  // ---------- Phase 2D & 2E: Account Extras, Advanced Profile & Admin Overview ----------

export const changeMyPassword = ({ currentPassword, newPassword }) =>
  request("/users/me/password", {
    method: "PUT",
    body: { currentPassword, newPassword },
  });

export const getMySummary = () => request("/users/me/summary");

export const getMyCommunities = () => request("/users/me/communities");

export const getAllBookings = () => request("/bookings");

export const getAdminOverview = () => request("/admin/overview");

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
    sport: c.sport && typeof c.sport === "object"
      ? c.sport.name
      : c.sport,
    location: c.location || c.address || c.city || "",
    pricePerHour:
      c.hourlyRate ??
      c.pricePerHour ??
      c.price_per_hour ??
      c.price ??
      null,
    image: c.imageUrl || c.image || c.photoUrl || "",
    rating: c.rating ?? null,
  };
}

// "08:00:00" -> "08:00"
function shortTime(t) {
  return t ? String(t).slice(0, 5) : "";
}


// Convert HH:mm into minutes since midnight.
function timeToMinutes(value) {
  if (!value) return null;

  const match = /^(\d{2}):(\d{2})/.exec(String(value));

  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours > 23 || minutes > 59) return null;

  return hours * 60 + minutes;
}

// Convert minutes since midnight into HH:mm.
function minutesToTime(value) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

// Generate booking slots using operating hours and existing bookings.
export function mapSlots(data, durationHours = 1) {
  if (!data) return [];

  // Do not generate slots when the court is unavailable.
  if (
    data.courtAvailability &&
    String(data.courtAvailability).toUpperCase() !== "AVAILABLE"
  ) {
    return [];
  }

  const opening = timeToMinutes(data.openingTime);
  const closing = timeToMinutes(data.closingTime);

  const interval = Number(data.slotIntervalMinutes);
  const durationMinutes = Number(durationHours) * 60;

  // Validate schedule configuration.
  if (
    opening === null ||
    closing === null ||
    closing <= opening ||
    !Number.isInteger(interval) ||
    interval <= 0 ||
    !Number.isFinite(durationMinutes) ||
    durationMinutes <= 0
  ) {
    return [];
  }

  const bookedSlots = Array.isArray(data.bookedSlots)
    ? data.bookedSlots
    : [];

  const slots = [];

  // Generate every valid starting time.
  for (
    let start = opening;
    start + durationMinutes <= closing;
    start += interval
  ) {
    const end = start + durationMinutes;

    // Check whether this time range overlaps an existing booking.
    const isBooked = bookedSlots.some((booking) => {
      const bookedStart = timeToMinutes(booking.startTime);
      const bookedEnd = timeToMinutes(booking.endTime);

      if (bookedStart === null || bookedEnd === null) {
        return false;
      }

      // Two time ranges overlap if each starts before the other ends.
      return start < bookedEnd && bookedStart < end;
    });

    const startTime = minutesToTime(start);
    const endTime = minutesToTime(end);

    slots.push({
      value: startTime,
      label: `${startTime} - ${endTime}`,
      available: !isBooked,
    });
  }

  return slots;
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

export function normalizePaymentStatus(rawStatus) {
  const s = String(rawStatus || "PENDING").toUpperCase();
  if (["PAID", "SUCCESS", "SUCCESSFUL", "SETTLED", "COMPLETED"].includes(s)) {
    return "successful";
  }
  if (["FAILED", "CANCELLED", "CANCELED", "EXPIRED", "REJECTED"].includes(s)) {
    return "failed";
  }
  return "pending";
}

export function mapBooking(b) {
  if (!b) return null;

  const courtObj =
    b.court && typeof b.court === "object"
      ? b.court
      : null;

  const payment = b.payment || null;

  const rawPaymentStatus =
    b.paymentStatus ??
    payment?.status ??
    null;

  return {
    id: b.id,
    courtId: b.courtId ?? courtObj?.id ?? null,
    courtName: b.courtName || courtObj?.name || "Court",
    sport: b.sport || courtObj?.sport?.name || courtObj?.sport || "",
    location: b.location || courtObj?.location || "",
    date: b.date || b.bookingDate || "",
    startTime: shortTime(b.startTime || b.time || ""),
    endTime: shortTime(b.endTime || ""),

    durationHours:
      b.durationHours ??
      (b.durationMinutes != null
        ? b.durationMinutes / 60
        : b.duration ?? 1),

    totalPrice: b.totalPrice ?? b.total ?? b.amount ?? null,

    status: String(b.status || "PENDING").toUpperCase(),

    paymentId: b.paymentId ?? payment?.id ?? null,

    paymentMethod:
      b.paymentMethod ||
      payment?.method ||
      payment?.paymentMethod ||
      "",

    // Never use booking status as payment status.
    paymentStatus: rawPaymentStatus
      ? normalizePaymentStatus(rawPaymentStatus)
      : "unknown",
  };
}

export function mapPayment(p) {
  if (!p) return null;
  return {
    id: p.id,
    bookingId: p.bookingId ?? p.booking?.id ?? null,
    method: p.method || p.paymentMethod || p.provider || "-",
    amount: p.amount ?? p.totalPrice ?? p.total ?? null,
    status: normalizePaymentStatus(p.status),
    rawStatus: String(p.status || "PENDING").toUpperCase(),
    paidAt: p.paidAt || p.updatedAt || p.createdAt || null,
  };
}

export function mapUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    name:
      u.name ||
      u.fullName ||
      [u.firstName, u.lastName].filter(Boolean).join(" "),
    email: u.email || "",
    phone: u.phone || u.phoneNumber || "",
    role: String(u.role || "USER").toUpperCase(),
  };
}

export function mapCommunity(c) {
  if (!c) return null;
  return {
    id: c.id,
    name: c.name || "Community",
    sport: c.sport && typeof c.sport === "object" ? c.sport.name : c.sport || "",
    description: c.description || "",
    city: c.city || c.location || "",
    memberCount:
      c.memberCount ??
      c.membersCount ??
      (Array.isArray(c.members) ? c.members.length : 0),
    isMember: Boolean(c.isMember ?? c.joined ?? false),
    imageUrl: c.imageUrl || c.image || "",
  };
}


export function mapCommunityEvent(ev) {
  if (!ev) return null;

  const startAt = ev.startAt ? new Date(ev.startAt) : null;
  const endAt = ev.endAt ? new Date(ev.endAt) : null;

  const validStart =
    startAt && !Number.isNaN(startAt.getTime());

  const validEnd =
    endAt && !Number.isNaN(endAt.getTime());

  const date = validStart
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(startAt)
    : "";

  const startTime = validStart
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(startAt)
    : "";

  const endTime = validEnd
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(endAt)
    : "";

  return {
    id: ev.id,
    title: ev.title || ev.name || "Community Event",
    date,
    time: startTime && endTime
      ? `${startTime} - ${endTime}`
      : startTime,
    location: ev.locationText || ev.location || ev.venue || "",
  };
}


export function mapCommunityMember(m) {
  if (!m) return null;
  const userObj = m.user && typeof m.user === "object" ? m.user : m;
  return {
    id: userObj.id || m.id,
    name: userObj.name || userObj.fullName || "Member",
    email: userObj.email || "-",
    joinedAt: m.joinedAt || m.createdAt || "",
  };
}

export function mapTeamMember(m) {
  if (!m) return null;
  return {
    id: m.id || m.name,
    name: m.name || "Team Member",
    role: m.role || m.position || "Co-Founder",
    bio: m.bio || m.description || "",
    avatar: m.avatarUrl || m.imageUrl || m.photo || "",
  };
}

export function mapContactSubject(s) {
  if (typeof s === "string") return { value: s, label: s };
  const label = s.label || s.name || s.title || String(s.id);
  return { value: s.code || label, label };
}