import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import {
  getCommunities,
  getSports,
  createCommunity,
  deleteCommunity,
  getCommunityMembers,
  mapCommunity,
  mapCommunityMember,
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

const EMPTY_FORM = {
  name: "",
  sport: "Badminton",
  city: "",
  description: "",
};

export default function AdminCommunities() {
  const communitiesResult = useFetch(() => getCommunities(), []);
  const sportsResult = useFetch(getSports, []);

  const communities = toList(communitiesResult.data).map(mapCommunity);
  const apiSports = toList(sportsResult.data).map((s) => mapSport(s).label);
  const sportOptions = apiSports.length > 0 ? apiSports : DEFAULT_SPORTS;

  // Add Community dialog
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // View Members dialog
  const [membersTarget, setMembersTarget] = useState(null);
  const membersResult = useFetch(
    () => getCommunityMembers(membersTarget?.id),
    [membersTarget?.id],
    { enabled: Boolean(membersTarget?.id) }
  );
  const members = toList(membersResult.data).map(mapCommunityMember);

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function openAddDialog() {
    setForm({ ...EMPTY_FORM, sport: sportOptions[0] || "Badminton" });
    setFormError(null);
    setAddOpen(true);
  }

  async function handleCreateCommunity(event) {
    event.preventDefault();
    setFormError(null);

    if (!form.name.trim() || !form.sport.trim()) {
      setFormError("Community name and sport are required.");
      return;
    }

    setSubmitting(true);
    try {
      await createCommunity({
        name: form.name.trim(),
        sport: form.sport.trim(),
        city: form.city.trim(),
        description: form.description.trim(),
      });
      setAddOpen(false);
      communitiesResult.reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleteError(null);
    setDeleting(true);
    try {
      await deleteCommunity(deleteTarget.id);
      setDeleteTarget(null);
      communitiesResult.reload();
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
          <h1 className="page-title">Manage Communities</h1>
          <p className="page-sub">
            Create sports communities, inspect member rosters, and remove inactive groups.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link to="/admin/courts" className="btn btn-ghost">
            Manage Courts
          </Link>
          <button type="button" className="btn btn-lime" onClick={openAddDialog}>
            + Add Community
          </button>
        </div>
      </div>

      {communitiesResult.loading ? (
        <div className="state-box">Loading communities...</div>
      ) : communitiesResult.error ? (
        <div className="state-box is-error">
          <p>Could not load communities: {communitiesResult.error}</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={communitiesResult.reload}
          >
            Try again
          </button>
        </div>
      ) : communities.length === 0 ? (
        <div className="state-box">
          <p>No communities created yet.</p>
          <button type="button" className="btn btn-lime" onClick={openAddDialog}>
            Add First Community
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Community Name</th>
                <th>Sport</th>
                <th>Location</th>
                <th>Members</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {communities.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                  </td>
                  <td>
                    <span className="sport-pill">{c.sport || "-"}</span>
                  </td>
                  <td>{c.city || "-"}</td>
                  <td>{c.memberCount}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setMembersTarget(c)}
                      >
                        View Members
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleteTarget(c);
                        }}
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

      {/* Add Community Dialog */}
      {addOpen && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !submitting) setAddOpen(false);
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true">
            <h2 className="admin-modal-title">Add New Community</h2>
            <p className="admin-modal-desc">
              Create a new sports community for Sweatify players.
            </p>

            {formError && (
              <p className="alert-error" style={{ marginBottom: 16 }} role="alert">
                {formError}
              </p>
            )}

            <form onSubmit={handleCreateCommunity} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="comm-name">
                  Community Name
                </label>
                <input
                  id="comm-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Jakarta Night Badminton"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="comm-sport">
                  Sport
                </label>
                <select
                  id="comm-sport"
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
                <label className="form-label" htmlFor="comm-city">
                  City / Area
                </label>
                <input
                  id="comm-city"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Jakarta Selatan"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="comm-desc">
                  Description
                </label>
                <textarea
                  id="comm-desc"
                  rows="3"
                  className="form-input"
                  placeholder="Describe skill levels, regular schedule, etc."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setAddOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-lime"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Community"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Members Dialog */}
      {membersTarget && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMembersTarget(null);
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true">
            <h2 className="admin-modal-title">
              Members · {membersTarget.name}
            </h2>
            <p className="admin-modal-desc">
              Registered members currently in this community.
            </p>

            {membersResult.loading ? (
              <div className="state-box">Loading member list...</div>
            ) : membersResult.error ? (
              <div className="state-box is-error">
                <p>{membersResult.error}</p>
              </div>
            ) : members.length === 0 ? (
              <div className="state-box">
                <p>No members have joined this community yet.</p>
              </div>
            ) : (
              <div className="confirm-grid">
                {members.map((m) => (
                  <div key={m.id} className="confirm-row">
                    <span>{m.name}</span>
                    <span>{m.email}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="admin-modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setMembersTarget(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Community Dialog */}
      {deleteTarget && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting)
              setDeleteTarget(null);
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true">
            <h2 className="admin-modal-title">Delete Community</h2>
            <p className="admin-modal-desc">
              Are you sure you want to delete{" "}
              <strong>{deleteTarget.name}</strong>? All memberships will be
              removed.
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
                onClick={() => setDeleteTarget(null)}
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