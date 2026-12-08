import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { sportIcon, sportTint } from "../data/sports";
import { formatRupiah } from "../utils/format";
import "./CourtCard.css";

// One court in the list. "court" is already mapped by mapCourt() in api/api.js.
export default function CourtCard({ court }) {
  // If the image link is missing or broken we show the sport emoji instead.
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = court.image && !imageFailed;
  // Keep ?sport=...&q=... in the URL when the booking popup opens,
  // so the list behind the popup stays the same.
  const { search } = useLocation();

  return (
    <article className="court-card">
      <div
        className="court-img"
        style={{ background: showImage ? undefined : sportTint(court.sport) }}
      >
        {showImage ? (
          <img
            src={court.image}
            alt={court.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span aria-hidden="true">{sportIcon(court.sport)}</span>
        )}
        {court.sport && <div className="court-badge">{court.sport}</div>}
      </div>

      <div className="court-body">
        <div className="court-name">{court.name}</div>
        {court.location && <div className="court-loc">📍 {court.location}</div>}
        {/* The rating is only shown when the API sends one */}
        {court.rating !== null && court.rating !== undefined && (
          <div className="court-rating">
            <span className="stars">★</span> {Number(court.rating).toFixed(1)}
          </div>
        )}

        <div className="court-info">
          <div className="court-price">
            {formatRupiah(court.pricePerHour)}
            <small>/hour</small>
          </div>
          <Link
            to={{ pathname: `/courts/${court.id}/book`, search }}
            className="btn-book"
          >
            Book →
          </Link>
        </div>
      </div>
    </article>
  );
}
