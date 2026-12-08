import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import {
  getCourts,
  getSports,
  getAdminOverview,
  getAllBookings,
  createCourt,
  updateCourt,
  deleteCourt,
  mapCourt,
  mapBooking,
  mapSport,
  toList,
} from "../api/api";
import "./AdminCourts.css";

const DEFAULT_SPORTS = [
  "Badminton",
  "Tennis",
  "Padel",
  "Futsal",
  "Basketball",
  "Football",
];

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

const EMPTY_FORM = {
  name: "",
  sport: "Badminton",
  location: "",
  pricePerHour: "",
  imageUrl: "",
};

export default function AdminCourts() {
  const courtsResult = useFetch(() => getCourts(), []);
  const sportsResult = useFetch(getSports, []);
  const overviewResult = useFetch(getAdminOverview, []);
  const allBookingsResult = useFetch(getAllBookings, []);

  const courts = toList(courtsResult.data).map(mapCourt);
  const apiSports = toList(sportsResult.data).map((s) => mapSport(s).label);
  const sportOptions = apiSports.length > 0 ? apiSports : DEFAULT_SPORTS;
  const overview = overviewResult.data || null;
  const allBookings = toList(allBookingsResult.data).map(mapBooking);

  // Add / Edit dialog state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation dialog state
  const [deletingCourt, setDeletingCourt] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function openAddDialog() {
    setEditingCourt(null);
    setForm({
      ...EMPTY_FORM,
      sport: sportOptions[0] || "Badminton",
    });
    setFormError(null);
    setFormModalOpen(true);
  }

  function openEditDialog(court) {
    setEditingCourt(court);
    setForm({
      name: court.name || "",
      sport: court.sport || sportOptions[0] || "Badminton",
      location: court.location || "",
      pricePerHour:
        court.pricePerHour !== null && court.pricePerHour !== undefined
          ? String(court.pricePerHour)
          : "",
      imageUrl: court.image || "",
    });
    setFormError(null);
    setFormModalOpen(true);
  }

  function closeFormDialog() {
    if (submitting) return;
    setFormModalOpen(false);
    setEditingCourt(null);
    setFormError(null);
  }

  async function handleSaveCourt(event) {
    event.preventDefault();
    setFormError(null);

    const priceNum = Number(form.pricePerHour);
    if (!form.name.trim() || !form.sport.trim() || !form.location.trim()) {
      setFormError("Court name, sport, and location are required.");
      return;
    }
    if (!form.pricePerHour || Number.isNaN(priceNum) || priceNum <= 0) {
      setFormError("Please enter a valid hourly price greater than 0.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      sport: form.sport.trim(),
      location: form.location.trim(),
      pricePerHour: priceNum,
      ...(form.imageUrl.trim() ? { imageUrl: form.imageUrl.trim() } : {}),
    };

    setSubmitting(true);
    try {
      if (editingCourt) {
        await updateCourt(editingCourt.id, payload);
      } else {
        await createCourt(payload);
      }
      setFormModalOpen(false);
      setEditingCourt(null);
      courtsResult.reload();
      overviewResult.reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function openDeleteDialog(court) {
    setDeletingCourt(court);
    setDeleteError(null);
  }

  function closeDeleteDialog() {
    if (deleting) return;
    setDeletingCourt(null);
    setDeleteError(null);
  }

  async function handleConfirmDelete() {
    if (!deletingCourt) return;
    setDeleteError(null);
    setDeleting(true);
    try {
      await deleteCourt(deletingCourt.id);
      setDeletingCourt(null);
      courtsResult.reload();
      overviewResult.reload();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="page">
      <div className="admin-header">
        <div>
          <div className="section-label">Admin Panel</div>
          <h1 className="page-title">Manage Courts</h1>
          <p className="page-sub">
            Add new courts, update pricing or details, and remove unavailable venues.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link to="/admin/communities" className="btn btn-ghost">
            Manage Communities
          </Link>
          <button type="button" className="btn btn-lime" onClick={openAddDialog}>
            + Add Court
          </button>
        </div>
      </div>

      {/* Admin Overview Cards */}
      {overview && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
            marginBottom: 28,
          }}
        >
          <div className="profile-card" style={{ padding: "20px 22px" }}>
            <div
              style={{
                fontFamily: '"Syne", sans-serif',
                fontSize: "1.6rem",
                fontWeight: 800,
                color: "var(--lime)",
              }}
            >
              {overview.totalCourts ?? courts.length}
            </div>
            <div
              style={{
                fontSize: "0.78rem",
                color: "var(--muted)",
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              Total Courts
            </div>
          </div>
          <div className="profile-card" style={{ padding: "20px 22px" }}>
            <div
              style={{
                fontFamily: '"Syne", sans-serif',
                fontSize: "1.6rem",
                fontWeight: 800,
                color: "var(--sky)",
              }}
            >
              {overview.totalBookings ?? allBookings.length}
            </div>
            <div
              style={{
                fontSize: "0.78rem",
                color: "var(--muted)",
                textTransform: "uppercase",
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
                fontSize: "1.6rem",
                fontWeight: 800,
                color: "var(--teal)",
              }}
            >
              {overview.totalCommunities ?? "-"}
            </div>
            <div
              style={{
                fontSize: "0.78rem",
                color: "var(--muted)",
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              Total Communities
            </div>
          </div>
        </div>
      )}

      {courtsResult.loading ? (
        <div className="state-box">Loading courts...</div>
      ) : courtsResult.error ? (
        <div className="state-box is-error">
          <p>Could not load courts: {courtsResult.error}</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={courtsResult.reload}
          >
            Try again
          </button>
        </div>
      ) : courts.length === 0 ? (
        <div className="state-box">
          <p>No courts found in the system yet.</p>
          <button type="button" className="btn btn-lime" onClick={openAddDialog}>
            Add First Court
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Court Name</th>
                <th>Sport</th>
                <th>Location</th>
                <th>Price / Hour</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courts.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                  </td>
                  <td>
                    <span className="sport-pill">{c.sport || "-"}</span>
                  </td>
                  <td>{c.location || "-"}</td>
                  <td>{formatCurrency(c.pricePerHour)}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => openEditDialog(c)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        onClick={() => openDeleteDialog(c)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* All Platform Bookings */}
      {allBookings.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2
            className="section-title"
            style={{ fontSize: "1.5rem", marginBottom: 16 }}
          >
            All Platform Bookings
          </h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Court</th>
                  <th>Date & Time</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {allBookings.map((b) => (
                  <tr key={b.id}>
                    <td>#{b.id}</td>
                    <td>{b.courtName}</td>
                    <td>
                      {b.date} · {b.startTime}
                    </td>
                    <td>{formatCurrency(b.totalPrice)}</td>
                    <td>
                      <span className={`mini-badge is-${b.paymentStatus}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add / Edit Court Dialog */}
      {formModalOpen && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeFormDialog();
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true">
            <h2 className="admin-modal-title">
              {editingCourt ? "Edit Court" : "Add New Court"}
            </h2>
            <p className="admin-modal-desc">
              {editingCourt
                ? "Update the court details below."
                : "Fill in the details to publish a new court for booking."}
            </p>

            {formError && (
              <p className="alert-error" style={{ marginBottom: 16 }} role="alert">
                {formError}
              </p>
            )}

            <form onSubmit={handleSaveCourt} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="court-name">
                  Court Name
                </label>
                <input
                  id="court-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. GOR Senayan Court A"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="court-sport">
                  Sport
                </label>
                <select
                  id="court-sport"
                  className="form-input"
                  value={form.sport}
                  onChange={(e) => setForm({ ...form, sport: e.target.value })}
                >
                  {sportOptions.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="court-location">
                  Location
                </label>
                <input
                  id="court-location"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Jakarta Selatan"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="court-price">
                  Price per Hour (IDR)
                </label>
                <input
                  id="court-price"
                  type="number"
                  min="1"
                  className="form-input"
                  placeholder="e.g. 150000"
                  value={form.pricePerHour}
                  onChange={(e) =>
                    setForm({ ...form, pricePerHour: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="court-image">
                  Image URL (Optional)
                </label>
                <input
                  id="court-image"
                  type="url"
                  className="form-input"
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeFormDialog}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-lime"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingCourt
                    ? "Save Changes"
                    : "Create Court"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingCourt && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeDeleteDialog();
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true">
            <h2 className="admin-modal-title">Delete Court</h2>
            <p className="admin-modal-desc">
              Are you sure you want to delete{" "}
              <strong>{deletingCourt.name}</strong>? This action cannot be
              undone.
            </p>

            {deleteError && (
              <p className="alert-error" role="alert">
                {deleteError}
              </p>
            )}

            <div className="admin-modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={closeDeleteDialog}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}