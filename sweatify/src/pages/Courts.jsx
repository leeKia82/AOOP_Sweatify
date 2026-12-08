import { useMemo, useState } from "react";
import { Outlet, useSearchParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import {
  getSports,
  getCourts,
  searchCourts,
  mapSport,
  mapCourt,
  toList,
} from "../api/api";
import fallbackSports from "../data/sports";
import SportFilter from "../components/SportFilter";
import CourtCard from "../components/CourtCard";
import "./Courts.css";

export default function Courts() {
  // The chosen sport and the search text live in the URL:
  //   /courts?sport=Badminton&q=gor
  // That is why the sport cards on the Home page can link straight to a filtered list.
  const [params, setParams] = useSearchParams();
  const sport = params.get("sport") || "";
  const query = params.get("q") || "";
  const [searchText, setSearchText] = useState(query);

  // 1. The sport chips. If the API fails or is empty, use the fixed list from data/sports.js
  const sportsResult = useFetch(getSports, []);
  const sportOptions = useMemo(() => {
    const fromApi = toList(sportsResult.data).map(mapSport);
    if (fromApi.length > 0) return fromApi;
    return fallbackSports.map((s) => ({ value: s.name, label: s.name }));
  }, [sportsResult.data]);

  // 2. The courts. A search uses /courts/search, otherwise /courts?sport=
  const courtsResult = useFetch(
    () => (query ? searchCourts(query) : getCourts(sport)),
    [sport, query],
  );
  const courts = useMemo(() => {
    let list = toList(courtsResult.data).map(mapCourt);
    // The search route only knows names, so we apply the sport chip ourselves.
    if (query && sport) {
      list = list.filter(
        (court) => String(court.sport).toLowerCase() === sport.toLowerCase(),
      );
    }
    return list;
  }, [courtsResult.data, query, sport]);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function handleSearch(event) {
    event.preventDefault();
    updateParam("q", searchText.trim());
  }

  function clearFilters() {
    setSearchText("");
    setParams(new URLSearchParams());
  }

  return (
    <main className="page-section courts-page">
      <p className="section-label">Book Court</p>
      <h2 className="section-title">Find Your Best Court</h2>

      <div className="booking-header">
        <p className="booking-header-label">🏅 Choose a sport</p>
        <SportFilter
          sports={sportOptions}
          selected={sport}
          onSelect={(value) => updateParam("sport", value)}
        />

        <form className="court-search" onSubmit={handleSearch} role="search">
          <input
            type="search"
            className="form-input"
            placeholder="Search court by name"
            aria-label="Search court by name"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <button type="submit" className="btn btn-lime">
            Search
          </button>
        </form>
      </div>

      {courtsResult.loading && <p className="state-box">Loading courts...</p>}

      {!courtsResult.loading && courtsResult.error && (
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
      )}

      {!courtsResult.loading && !courtsResult.error && courts.length === 0 && (
        <div className="state-box">
          <p>
            No courts found{sport ? ` for ${sport}` : ""}
            {query ? ` matching "${query}"` : ""}.
          </p>
          {(sport || query) && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!courtsResult.loading && !courtsResult.error && courts.length > 0 && (
        <div className="courts-grid">
          {courts.map((court) => (
            <CourtCard key={court.id} court={court} />
          ))}
        </div>
      )}

      {/* The booking popup (route /courts/:id/book) opens on top of this list */}
      <Outlet />
    </main>
  );
}
