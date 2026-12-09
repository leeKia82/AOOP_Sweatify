
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import {
  getMe,
  updateMe,
  changeMyPassword,
  getMySummary,
  getMyBookings,
  getMyCommunities,
  cancelBooking,
  leaveCommunity,
  mapUser,
  mapBooking,
  mapCommunity,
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
  const summaryResult = useFetch(getMySummary, []);
  const bookingsResult = useFetch(getMyBookings, []);
  const communitiesResult = useFetch(getMyCommunities, []);

  const user = mapUser(userResult.data);

  // Extract individual values to prevent unnecessary useEffect executions.
  const userName = user?.name || "";
  const userEmail = user?.email || "";
  const userPhone = user?.phone || "";
  const hasUser = Boolean(user);

  const summary = summaryResult.data || null;
  const bookings = toList(bookingsResult.data).map(mapBooking);
  const myCommunities = toList(communitiesResult.data).map(mapCommunity);

  // Edit profile state
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [profileSuccess, setProfileSuccess] = useState(null);

  // Change password state
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState(null);
  const [pwSuccess, setPwSuccess] = useState(null);

  // Cancel booking & Leave community state
  const [cancellingId, setCancellingId] = useState(null);
  const [leavingId, setLeavingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  // Update the form when the user's details change.
  useEffect(() => {
    if (hasUser && !editing) {
      setForm({
        name: userName,
        email: userEmail,
        phone: userPhone,
      });
    }
  }, [hasUser, userName, userEmail, userPhone, editing]);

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

  async function handleChangePassword(event) {
    event.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setPwError("Please enter your current password and new password.");
      return;
    }

    if (pwForm.newPassword.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError("New password and confirmation do not match.");
      return;
    }

    setPwSaving(true);

    try {
      await changeMyPassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });

      setPwSuccess("Password updated successfully.");
      setPwForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  }

  async function handleCancelBooking(bookingId) {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    setActionError(null);
    setCancellingId(bookingId);

    try {
      await cancelBooking(bookingId);
      bookingsResult.reload();
      summaryResult.reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  async function handleLeaveCommunity(communityId) {
    if (!window.confirm("Leave this community?")) {
      return;
    }

    setActionError(null);
    setLeavingId(communityId);

    try {
      await leaveCommunity(communityId);
      communitiesResult.reload();
      summaryResult.reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLeavingId(null);
    }
  }

  const totalBookingsCount =
    summary?.totalBookings ?? summary?.bookingsCount ?? bookings.length;

  const totalCommunitiesCount =
    summary?.totalCommunities ??
    summary?.communitiesCount ??
    myCommunities.length;

  return (
    <main className="page">
      <div className="section-label">Member Overview</div>

      <h1 className="page-title">My Profile & Activity</h1>

      <p className="page-sub">
        Manage your personal details, security settings, court bookings,
        and joined communities.
      </p>

      {/* Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 32,
        }}
      >
        <div className="profile-card" style={{ padding: "20px 22px" }}>
          <div
            style={{
              fontFamily: '"Syne", sans-serif',
              fontSize: "1.7rem",
              fontWeight: 800,
              color: "var(--lime)",
            }}
          >
            {totalBookingsCount}
          </div>

          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: "0.7px",
              fontWeight: 600,
            }}
          >
            Total Bookings
          </div>
        </div>

        <div className="profile-card" style={{ padding: "20px 22px" }}>
          <div
            style={{
              fontFamily: '"Syne", sans-serif',
              fontSize: "1.7rem",
              fontWeight: 800,
              color: "var(--sky)",
            }}
          >
            {totalCommunitiesCount}
          </div>

          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: "0.7px",
              fontWeight: 600,
            }}
          >
            Joined Communities
          </div>
        </div>
      </div>

      <div className="profile-layout">
        {/* Left column: Personal Details + Change Password */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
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
              <p
                className="alert-error"
                style={{ marginBottom: 16 }}
                role="alert"
              >
                {profileError}
              </p>
            )}

            {userResult.loading ? (
              <div className="state-box">Loading profile...</div>
            ) : userResult.error || !user ? (
              <div className="state-box is-error">
                <p>
                  {userResult.error || "Could not load profile details."}
                </p>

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
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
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
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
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
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                  />
                </div>

                <div className="profile-edit-actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setEditing(false)}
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

          {/* Change Password Card */}
          <section className="profile-card">
            <div className="profile-card-header">
              <h2 className="profile-card-title">Change Password</h2>
            </div>

            {pwSuccess && (
              <p className="alert-ok" style={{ marginBottom: 16 }}>
                {pwSuccess}
              </p>
            )}

            {pwError && (
              <p
                className="alert-error"
                style={{ marginBottom: 16 }}
                role="alert"
              >
                {pwError}
              </p>
            )}

            <form onSubmit={handleChangePassword} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="pw-current">
                  Current Password
                </label>

                <input
                  id="pw-current"
                  type="password"
                  className="form-input"
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, currentPassword: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pw-new">
                  New Password
                </label>

                <input
                  id="pw-new"
                  type="password"
                  className="form-input"
                  value={pwForm.newPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, newPassword: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pw-confirm">
                  Confirm New Password
                </label>

                <input
                  id="pw-confirm"
                  type="password"
                  className="form-input"
                  value={pwForm.confirmPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, confirmPassword: e.target.value })
                  }
                />
              </div>

              <button
                type="submit"
                className="btn btn-ghost btn-block"
                disabled={pwSaving}
              >
                {pwSaving ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>
        </div>

        {/* Right column: My Bookings + My Communities */}
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          {actionError && (
            <p className="alert-error" role="alert">
              {actionError}
            </p>
          )}

          {/* My Bookings */}
          <section>
            <div className="profile-card-header">
              <h2 className="profile-card-title">My Bookings</h2>

              <Link to="/courts" className="btn btn-lime">
                + Book a Court
              </Link>
            </div>

            {bookingsResult.loading ? (
              <div className="state-box">Loading your bookings...</div>
            ) : bookingsResult.error ? (
              <div className="state-box is-error">
                <p>Could not load bookings: {bookingsResult.error}</p>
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

          {/* My Communities */}
          <section>
            <div className="profile-card-header">
              <h2 className="profile-card-title">My Communities</h2>

              <Link to="/communities" className="btn btn-ghost">
                Browse Squads
              </Link>
            </div>

            {communitiesResult.loading ? (
              <div className="state-box">Loading your communities...</div>
            ) : communitiesResult.error ? (
              <div className="state-box is-error">
                <p>Could not load your communities: {communitiesResult.error}</p>
              </div>
            ) : myCommunities.length === 0 ? (
              <div className="state-box">
                <p>You have not joined any sports communities yet.</p>

                <Link to="/communities" className="btn btn-lime">
                  Join a Community
                </Link>
              </div>
            ) : (
              <div className="bookings-list">
                {myCommunities.map((c) => (
                  <article key={c.id} className="booking-item-card">
                    <div className="booking-item-main">
                      <h3>{c.name}</h3>

                      <p className="booking-item-meta">
                        {c.sport}
                        {c.city ? ` · ${c.city}` : ""} · {c.memberCount} members
                      </p>
                    </div>

                    <div className="booking-item-actions">
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        disabled={leavingId === c.id}
                        onClick={() => handleLeaveCommunity(c.id)}
                      >
                        {leavingId === c.id ? "Leaving..." : "Leave"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
