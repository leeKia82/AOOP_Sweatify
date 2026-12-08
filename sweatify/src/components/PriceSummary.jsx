import { formatRupiah } from "../utils/format";

// The "Price Summary" box: hourly price, duration and total.
// Styles for .price-summary are in pages/Booking.css.
//
//   court    : the mapped court (used when the quote has no hourly price)
//   quote    : the mapped answer of GET /api/bookings/quote
export default function PriceSummary({
  court,
  quote,
  durationHours,
  loading,
  error,
  onRetry,
}) {
  return (
    <div className="price-summary">
      {loading && <p className="ps-note">Calculating price...</p>}

      {!loading && error && (
        <div>
          <p className="field-error">Could not get the price: {error}</p>
          <button type="button" className="btn btn-ghost" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && quote && (
        <>
          <div className="ps-row">
            <span>Hourly price</span>
            <span>
              {formatRupiah(
                quote.pricePerHour ?? (court && court.pricePerHour),
              )}
            </span>
          </div>
          <div className="ps-row">
            <span>Duration</span>
            <span>
              {durationHours} {Number(durationHours) === 1 ? "hour" : "hours"}
            </span>
          </div>
          <div className="ps-row total">
            <span>Total</span>
            <span>{formatRupiah(quote.total)}</span>
          </div>
        </>
      )}
    </div>
  );
}
