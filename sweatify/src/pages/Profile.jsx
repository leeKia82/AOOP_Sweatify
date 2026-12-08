import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import {
  getMe,
  updateMe,
  getMyBookings,
  cancelBooking,
  mapUser,
  mapBooking,
  toList,
} from "../api/api";
import "./Profile.css";

function formatCurrency(value) {
  if (value === null || value === undefined || value === "") return "-";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

export default function Profile() {
  const userResult = useFetch(getMe, []);
  const bookingsResult = useFetch(getMyBookings, []);

  const user = mapUser(userResult.data);
  const bookings = toList(bookingsResult.data).map(mapBooking);

  // Edit profile state
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [profileSuccess, setProfileSuccess] = useState(null);

  // Cancel booking state
  const [cancellingId, setCancellingId] = useState(null);
  const [bookingActionError, setBookingActionError] = useState(null);

  useEffect(() => {
    if (user && !editing) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user, editing]);

  function startEdit() {
    setProfileError(null);
    setProfileSuccess(null);
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });
    setEditing(true);
  }

  function cancelEdit() {
    setProfileError(null);
    setEditing(false);
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setProfileError("Name, email, and phone number are required.");
      return;
    }

    setSaving(true);
    try {
      await updateMe({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      });
      setEditing(false);
      setProfileSuccess("Profile details updated.");
      userResult.reload();
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCancelBooking(bookingId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );
    if (!confirmed) return;

    setBookingActionError(null);
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
      bookingsResult.reload();
    } catch (err) {
      setBookingActionError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <main className="page">
      <div className="section-label">Member Account</div>
      <h1 className="page-title">My Profile & Bookings</h1>
      <p className="page-sub">
        Manage your personal contact information and track your court reservations.
      </p>

      <div className="profile-layout">
        {/* Left column: Personal Details */}
        <section className="profile-card">
          <div className="profile-card-header">
            <h2 className="profile-card-title">Personal Details</h2>
            {!editing && user && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={startEdit}
              >
                Edit
              </button>
            )}
          </div>

          {profileSuccess && (
            <p className="alert-ok" style={{ marginBottom: 16 }}>
              {profileSuccess}
            </p>
          )}
          {profileError && (
            <p className="alert-error" style={{ marginBottom: 16 }} role="alert">
              {profileError}
            </p>
          )}

          {userResult.loading ? (
            <div className="state-box">Loading profile...</div>
          ) : userResult.error || !user ? (
            <div className="state-box is-error">
              <p>{userResult.error || "Could not load profile details."}</p>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={userResult.reload}
              >
                Try again
              </button>
            </div>
          ) : editing ? (
            <form onSubmit={handleSaveProfile} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-name">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-email">
                  Email Address
                </label>
                <input
                  id="prof-email"
                  type="email"
                  className="form-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-phone">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  className="form-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="profile-edit-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={cancelEdit}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-lime"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-info-list">
              <div className="profile-info-item">
                <label>Full Name</label>
                <p>{user.name || "-"}</p>
              </div>
              <div className="profile-info-item">
                <label>Email</label>
                <p>{user.email || "-"}</p>
              </div>
              <div className="profile-info-item">
                <label>Phone Number</label>
                <p>{user.phone || "-"}</p>
              </div>
            </div>
          )}
        </section>

        {/* Right column: My Bookings */}
        <section>
          <div className="profile-card-header">
            <h2 className="profile-card-title">My Bookings</h2>
            <Link to="/courts" className="btn btn-lime">
              + Book a Court
            </Link>
          </div>

          {bookingActionError && (
            <p className="alert-error" style={{ marginBottom: 16 }} role="alert">
              {bookingActionError}
            </p>
          )}

          {bookingsResult.loading ? (
            <div className="state-box">Loading your bookings...</div>
          ) : bookingsResult.error ? (
            <div className="state-box is-error">
              <p>Could not load bookings: {bookingsResult.error}</p>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={bookingsResult.reload}
              >
                Try again
              </button>
            </div>
          ) : bookings.length === 0 ? (
            <div className="state-box">
              <p>You do not have any court bookings yet.</p>
              <Link to="/courts" className="btn btn-lime">
                Explore Courts
              </Link>
            </div>
          ) : (
            <div className="bookings-list">
              {bookings.map((b) => {
                const isCancelled = [
                  "CANCELLED",
                  "CANCELED",
                  "FAILED",
                  "EXPIRED",
                ].includes(b.status);
                const canCancel =
                  !isCancelled && b.status !== "COMPLETED";
                const timeText = b.endTime
                  ? `${b.startTime} - ${b.endTime}`
                  : `${b.startTime} (${b.durationHours}h)`;

                return (
                  <article key={b.id} className="booking-item-card">
                    <div className="booking-item-main">
                      <h3>{b.courtName}</h3>
                      <p className="booking-item-meta">
                        Booking #{b.id}
                        {b.sport ? ` · ${b.sport}` : ""}
                        <br />
                        Date: <strong>{b.date || "-"}</strong> · Time:{" "}
                        <strong>{timeText}</strong>
                      </p>
                      <div className="booking-item-badges">
                        <span className="mini-badge">
                          Booking: {b.status}
                        </span>
                        <span className={`mini-badge is-${b.paymentStatus}`}>
                          Payment: {b.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="booking-item-side">
                      <div className="booking-item-price">
                        {formatCurrency(b.totalPrice)}
                      </div>
                      <div className="booking-item-actions">
                        <Link
                          to={`/bookings/${b.id}/confirmation`}
                          className="btn btn-ghost"
                        >
                          Details
                        </Link>
                        {canCancel && (
                          <button
                            type="button"
                            className="btn btn-danger-ghost"
                            disabled={cancellingId === b.id}
                            onClick={() => handleCancelBooking(b.id)}
                          >
                            {cancellingId === b.id
                              ? "Cancelling..."
                              : "Cancel"}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}