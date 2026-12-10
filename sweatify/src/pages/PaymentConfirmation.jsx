import { Link, useParams, useSearchParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import {
  getBooking,
  getPayment,
  mapBooking,
  mapPayment,
} from "../api/api";
import "./PaymentConfirmation.css";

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

export default function PaymentConfirmation() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const queryPaymentId = searchParams.get("paymentId");

  const bookingResult = useFetch(() => getBooking(id), [id]);
  const booking = mapBooking(bookingResult.data);

  const effectivePaymentId = queryPaymentId || booking?.paymentId;

  const paymentResult = useFetch(
    () => getPayment(effectivePaymentId),
    [effectivePaymentId],
    { enabled: Boolean(effectivePaymentId) }
  );
  const payment = mapPayment(paymentResult.data);

  const rawStatus = payment?.status || booking?.paymentStatus;

const validStatuses = ["successful", "pending", "failed"];

const status = validStatuses.includes(rawStatus)
  ? rawStatus
  : "pending";

const statusInfo = {
  successful: {
    badge: "Payment Successful",
    title: "Booking Confirmed!",
    desc: "Your payment has been confirmed by the server. See you on the court!",
  },

  pending: {
    badge: "Payment Pending",
    title: "Awaiting Payment Confirmation",
    desc: "Your booking is reserved. Please wait while we check your payment status.",
  },

  failed: {
    badge: "Payment Failed",
    title: "Payment Did Not Go Through",
    desc: "We could not confirm your payment. Please try booking again or contact support if funds were deducted.",
  },
}[status];

  function handleRefresh() {
    bookingResult.reload();
    if (effectivePaymentId) paymentResult.reload();
  }

  if (bookingResult.loading) {
    return (
      <main className="page">
        <div className="confirm-wrap">
          <div className="state-box">Loading booking and payment details...</div>
        </div>
      </main>
    );
  }

  if (bookingResult.error || !booking) {
    return (
      <main className="page">
        <div className="confirm-wrap">
          <div className="state-box is-error">
            <p>
              Could not load confirmation details:{" "}
              {bookingResult.error || "Booking not found."}
            </p>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={bookingResult.reload}
            >
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const displayTime = booking.endTime
    ? `${booking.startTime} - ${booking.endTime}`
    : booking.startTime || "-";

  const displayMethod = payment?.method || booking.paymentMethod || "-";
  const displayTotal = payment?.amount ?? booking.totalPrice;

  return (
    <main className="page">
      <div className="confirm-wrap">
        <div className="confirm-card">
          <span className={`status-badge is-${status}`}>
            {statusInfo.badge}
          </span>
          <h1 className="confirm-title">{statusInfo.title}</h1>
          <p className="confirm-sub">{statusInfo.desc}</p>

          {paymentResult.error && (
            <p className="alert-error" style={{ marginBottom: 20 }}>
              Note: Could not fetch latest payment record ({paymentResult.error}).
            </p>
          )}

          <div className="confirm-grid">
            <div className="confirm-row">
              <span>Booking ID</span>
              <span>#{booking.id}</span>
            </div>
            {effectivePaymentId && (
              <div className="confirm-row">
                <span>Payment ID</span>
                <span>#{effectivePaymentId}</span>
              </div>
            )}
            <div className="confirm-row">
              <span>Court</span>
              <span>
                {booking.courtName}
                {booking.sport ? ` (${booking.sport})` : ""}
              </span>
            </div>
            <div className="confirm-row">
              <span>Date</span>
              <span>{booking.date || "-"}</span>
            </div>
            <div className="confirm-row">
              <span>Time</span>
              <span>{displayTime}</span>
            </div>
            <div className="confirm-row">
              <span>Duration</span>
              <span>
                {booking.durationHours}{" "}
                {Number(booking.durationHours) === 1 ? "hour" : "hours"}
              </span>
            </div>
            <div className="confirm-row">
              <span>Payment Method</span>
              <span>{displayMethod}</span>
            </div>
            <div className="confirm-row is-total">
              <span>Total Price</span>
              <span>{formatCurrency(displayTotal)}</span>
            </div>
          </div>

          <div className="confirm-actions">
            {status === "pending" && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleRefresh}
                disabled={paymentResult.loading}
              >
                {paymentResult.loading ? "Checking..." : "Refresh Status"}
              </button>
            )}
            <Link to="/profile" className="btn btn-lime">
              Go to My Bookings
            </Link>
            <Link to="/" className="btn btn-ghost">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}