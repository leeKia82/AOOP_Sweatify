import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import {
  getCommunities,
  getCommunityStats,
  getCommunity,
  getCommunityNextEvent,
  getSports,
  joinCommunity,
  leaveCommunity,
  mapCommunity,
  mapCommunityEvent,
  mapSport,
  toList,
} from "../api/api";
import "./Communities.css";

const DEFAULT_SPORTS = [
  "Badminton",
  "Tennis",
  "Padel",
  "Futsal",
  "Basketball",
  "Football",
];

export default function Communities() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [selectedSport, setSelectedSport] = useState("");
  const [activeCommunityId, setActiveCommunityId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [actionError, setActionError] = useState(null);

  const sportsResult = useFetch(getSports, []);
  const statsResult = useFetch(getCommunityStats, []);
  const listResult = useFetch(
    () => getCommunities(selectedSport),
    [selectedSport]
  );

  const detailResult = useFetch(
    () => getCommunity(activeCommunityId),
    [activeCommunityId],
    { enabled: Boolean(activeCommunityId) }
  );
  const nextEventResult = useFetch(
    () => getCommunityNextEvent(activeCommunityId),
    [activeCommunityId],
    { enabled: Boolean(activeCommunityId) }
  );

  const apiSports = toList(sportsResult.data).map((s) => mapSport(s).label);
  const sports = apiSports.length > 0 ? apiSports : DEFAULT_SPORTS;
  const communities = toList(listResult.data).map(mapCommunity);
  const stats = statsResult.data || null;

  const activeCommunity = mapCommunity(detailResult.data);
  const nextEvent = mapCommunityEvent(nextEventResult.data);

  function openDetail(id) {
    setActionMessage(null);
    setActionError(null);
    setActiveCommunityId(id);
  }

  function closeDetail() {
    if (actionLoading) return;
    setActiveCommunityId(null);
    setActionMessage(null);
    setActionError(null);
  }

  async function handleJoin() {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    setActionError(null);
    setActionMessage(null);
    setActionLoading(true);
    try {
      await joinCommunity(activeCommunityId);
      setActionMessage("Membership confirmed! Welcome to the community.");
      detailResult.reload();
      listResult.reload();
      statsResult.reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleLeave() {
    setActionError(null);
    setActionMessage(null);
    setActionLoading(true);
    try {
      await leaveCommunity(activeCommunityId);
      setActionMessage("You have left this community.");
      detailResult.reload();
      listResult.reload();
      statsResult.reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <main className="page">
      <div className="section-label">Sweatify Squads</div>
      <h1 className="page-title">Sports Communities</h1>
      <p className="page-sub">
        Find local players, join weekly sparring sessions, and stay active together.
      </p>

      {/* Community Stats */}
      {stats && (
        <div className="comm-stats-grid">
          <div className="comm-stat-card">
            <div className="comm-stat-value">
              {stats.totalCommunities ?? communities.length}
            </div>
            <div className="comm-stat-label">Active Communities</div>
          </div>
          <div className="comm-stat-card">
            <div className="comm-stat-value">{stats.totalMembers ?? "-"}</div>
            <div className="comm-stat-label">Total Members</div>
          </div>
          <div className="comm-stat-card">
            <div className="comm-stat-value">{stats.upcomingEvents ?? "-"}</div>
            <div className="comm-stat-label">Upcoming Sessions</div>
          </div>
          <div className="comm-stat-card">
            <div className="comm-stat-value">
              {stats.sportsCovered ?? sports.length}
            </div>
            <div className="comm-stat-label">Sports Covered</div>
          </div>
        </div>
      )}

      {/* Sport Filter Chips */}
      <div className="comm-filters">
        <button
          type="button"
          className={`comm-chip ${selectedSport === "" ? "active" : ""}`}
          onClick={() => setSelectedSport("")}
        >
          All Sports
        </button>
        {sports.map((sp) => (
          <button
            key={sp}
            type="button"
            className={`comm-chip ${selectedSport === sp ? "active" : ""}`}
            onClick={() => setSelectedSport(sp)}
          >
            {sp}
          </button>
        ))}
      </div>

      {/* Community Cards */}
      {listResult.loading ? (
        <div className="state-box">Loading communities...</div>
      ) : listResult.error ? (
        <div className="state-box is-error">
          <p>Could not load communities: {listResult.error}</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={listResult.reload}
          >
            Try again
          </button>
        </div>
      ) : communities.length === 0 ? (
        <div className="state-box">
          <p>No communities found for this filter.</p>
        </div>
      ) : (
        <div className="comm-grid">
          {communities.map((c) => (
            <article key={c.id} className="comm-card">
              <div>
                <div className="comm-card-top">
                  <span className="sport-pill">{c.sport || "Multi-sport"}</span>
                  {c.isMember && (
                    <span className="mini-badge is-successful">Joined</span>
                  )}
                </div>
                <h3>{c.name}</h3>
                <p className="comm-card-desc">
                  {c.description ||
                    "Connect with fellow players and join regular court sessions."}
                </p>
              </div>

              <div className="comm-card-footer">
                <span className="comm-members-count">
                  {c.memberCount} {c.memberCount === 1 ? "member" : "members"}
                  {c.city ? ` · ${c.city}` : ""}
                </span>
                <button
                  type="button"
                  className="btn btn-lime"
                  onClick={() => openDetail(c.id)}
                >
                  {c.isMember ? "View Details" : "Join"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Community Detail / Join Overlay */}
      {activeCommunityId && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeDetail();
          }}
        >
          <div className="admin-modal" role="dialog" aria-modal="true">
            {detailResult.loading ? (
              <p className="state-box">Loading community details...</p>
            ) : detailResult.error || !activeCommunity ? (
              <>
                <div className="state-box is-error">
                  <p>{detailResult.error || "Community not found."}</p>
                </div>
                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={closeDetail}
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="sport-pill" style={{ marginBottom: 12 }}>
                  {activeCommunity.sport}
                </span>
                <h2 className="admin-modal-title">{activeCommunity.name}</h2>
                <p className="admin-modal-desc">
                  {activeCommunity.description ||
                    "Join our community sessions and meet new teammates."}
                </p>

                <div className="confirm-grid" style={{ marginBottom: 16 }}>
                  <div className="confirm-row">
                    <span>Location</span>
                    <span>{activeCommunity.city || "Jakarta"}</span>
                  </div>
                  <div className="confirm-row">
                    <span>Members</span>
                    <span>{activeCommunity.memberCount}</span>
                  </div>
                  <div className="confirm-row">
                    <span>Status</span>
                    <span>
                      {activeCommunity.isMember ? "Active Member" : "Not Joined"}
                    </span>
                  </div>
                </div>

                {/* Next Event Box */}
                <div className="comm-event-box">
                  <div className="comm-event-label">Next Upcoming Event</div>
                  {nextEventResult.loading ? (
                    <p className="comm-event-meta">Checking schedule...</p>
                  ) : nextEvent ? (
                    <>
                      <div className="comm-event-title">{nextEvent.title}</div>
                      <div className="comm-event-meta">
                        {nextEvent.date}
                        {nextEvent.time ? ` · ${nextEvent.time}` : ""}
                        {nextEvent.location ? ` · ${nextEvent.location}` : ""}
                      </div>
                    </>
                  ) : (
                    <p className="comm-event-meta">
                      No upcoming event scheduled yet.
                    </p>
                  )}
                </div>

                {actionMessage && (
                  <p className="alert-ok" style={{ marginBottom: 14 }}>
                    {actionMessage}
                  </p>
                )}
                {actionError && (
                  <p
                    className="alert-error"
                    style={{ marginBottom: 14 }}
                    role="alert"
                  >
                    {actionError}
                  </p>
                )}

                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={closeDetail}
                    disabled={actionLoading}
                  >
                    Close
                  </button>
                  {activeCommunity.isMember ? (
                    <button
                      type="button"
                      className="btn btn-danger-ghost"
                      onClick={handleLeave}
                      disabled={actionLoading}
                    >
                      {actionLoading ? "Leaving..." : "Leave Community"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-lime"
                      onClick={handleJoin}
                      disabled={actionLoading}
                    >
                      {actionLoading
                        ? "Joining..."
                        : isLoggedIn
                        ? "Confirm Membership"
                        : "Login to Join"}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}