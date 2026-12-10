import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import {
  getCourt,
  getAvailability,
  getQuote,
  getPaymentMethods,
  createBooking,
  createPayment,
  mapCourt,
  mapSlots,
  mapQuote,
  mapPaymentMethod,
  toList,
} from "../api/api";
import TimeSlotPicker from "../components/TimeSlotPicker";
import PriceSummary from "../components/PriceSummary";
import PaymentMethodList from "../components/PaymentMethodList";
import "./Booking.css";


const DURATIONS = [1, 2, 3, 4]; // hours the user can choose

// Today as "2026-12-06" (the format <input type="date"> and the API use)
function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// A window that opens on top of the court list (route /courts/:id/book).
// Closing it goes back to /courts and keeps ?sport= and ?q= in the URL.
function Modal({ onClose, children }) {
  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // the page behind does not scroll
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose(); // click outside
      }}
    >
      <div className="modal" role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
}

export default function Booking() {
  const { id } = useParams(); // the court id from the URL: /courts/:id/book
  const navigate = useNavigate();
  const { search } = useLocation();

  const { user } = useAuth();
  const closeModal = () => navigate({ pathname: "/courts", search });

  // What the user chooses
  const [date, setDate] = useState(todayString());
  const [selectedSlot, setSelectedSlot] = useState("");
  const [duration, setDuration] = useState(1);
  const [selectedMethod, setSelectedMethod] = useState("");

  // Submitting
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [payment, setPayment] = useState(null);

  // Data from the API
  const courtResult = useFetch(() => getCourt(id), [id]);
  const availabilityResult = useFetch(
    () => getAvailability(id, date),
    [id, date],
    { enabled: Boolean(date) },
  );
  const quoteResult = useFetch(() => getQuote(id, duration), [id, duration]);
  const methodsResult = useFetch(getPaymentMethods, []);

  const court = courtResult.data ? mapCourt(courtResult.data) : null;
  const slots = mapSlots(availabilityResult.data, duration);
  const quote = mapQuote(quoteResult.data);
  const methods = toList(methodsResult.data).map(mapPaymentMethod);

  // If the user changes the date, time or duration, a booking we already created
  // no longer matches what they see, so we forget it and create a new one on pay.
  function changeDate(value) {
    setDate(value);
    setSelectedSlot("");
    setCreatedBooking(null);
  }
  function changeSlot(value) {
    setSelectedSlot(value);
    setCreatedBooking(null);
  }
  function changeDuration(value) {
    setDuration(Number(value));
    setSelectedSlot("");
    setCreatedBooking(null);
  }

  async function handlePay(event) {
    event.preventDefault();
    setFormError(null);

    // Validation: do not send anything if something is missing
    if (!date || !selectedSlot) {
      setFormError("Please choose a date and an available time slot.");
      return;
    }
    if (!selectedMethod) {
      setFormError("Please choose a payment method.");
      return;
    }
    if (!quote) {
      setFormError("The price is not loaded yet. Please wait or try again.");
      return;
    }

    setSubmitting(true);
    try {
      // Step 4 of the flow: create the booking (only if we have not already)
      let booking = createdBooking;
      if (!booking) {
        booking = await createBooking({
          courtId: id,
          userId: user?.id,
          bookingDate: date,
          startTime: selectedSlot,
          durationMinutes: duration * 60,
        });
      }

      // Step 5 of the flow: start the payment for that booking
      const result = await createPayment({
        bookingId: booking.id,
        method: selectedMethod,
      });
      const paymentQuery = result?.id ? `?paymentId=${result.id}` : "";
      navigate(`/bookings/${booking.id}/confirmation${paymentQuery}`);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // ----- Court could not be loaded -----
  if (courtResult.loading) {
    return (
      <Modal onClose={closeModal}>
        <p className="state-box">Loading court...</p>
      </Modal>
    );
  }
  if (courtResult.error || !court) {
    return (
      <Modal onClose={closeModal}>
        <div className="state-box is-error">
          <p>
            Could not load this court: {courtResult.error || "Court not found."}
          </p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={courtResult.reload}
          >
            Try again
          </button>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn-cancel" onClick={closeModal}>
            Close
          </button>
        </div>
      </Modal>
    );
  }

  // ----- After paying: show the result -----
  if (payment) {
    return (
      <Modal onClose={closeModal}>
        <PaymentResult
          court={court}
          booking={createdBooking}
          payment={payment}
          onTryAgain={() => setPayment(null)}
          onClose={closeModal}
        />
      </Modal>
    );
  }

  // ----- The booking form -----
  return (
    <Modal onClose={closeModal}>
      <form onSubmit={handlePay} noValidate>
        <div className="modal-title">Book {court.name}</div>
        <p className="modal-info">
          {[court.sport, court.location].filter(Boolean).join(" · ")}
        </p>

        <div className="form-group">
          <label className="form-label" htmlFor="date">
            Date
          </label>
          <input
            id="date"
            type="date"
            className="form-input"
            min={todayString()}
            value={date}
            onChange={(event) => changeDate(event.target.value)}
          />
        </div>

        <label className="form-label">Choose a time slot</label>
        <TimeSlotPicker
          slots={slots}
          selected={selectedSlot}
          onSelect={changeSlot}
          loading={availabilityResult.loading}
          error={availabilityResult.error}
          onRetry={availabilityResult.reload}
        />

        <label className="form-label modal-gap" htmlFor="duration">
          Duration
        </label>
        <select
          id="duration"
          className="form-input"
          value={duration}
          onChange={(event) => changeDuration(event.target.value)}
        >
          {DURATIONS.map((hours) => (
            <option key={hours} value={hours}>
              {hours} {hours === 1 ? "hour" : "hours"}
            </option>
          ))}
        </select>

        <PriceSummary
          court={court}
          quote={quote}
          durationHours={duration}
          loading={quoteResult.loading}
          error={quoteResult.error}
          onRetry={quoteResult.reload}
        />

        <label className="form-label modal-gap">Payment method</label>
        <PaymentMethodList
          methods={methods}
          selected={selectedMethod}
          onSelect={setSelectedMethod}
          loading={methodsResult.loading}
          error={methodsResult.error}
          onRetry={methodsResult.reload}
        />

        {formError && (
          <p className="alert-error modal-gap" role="alert">
            {formError}
          </p>
        )}
        {createdBooking && !formError && (
          <p className="alert-ok modal-gap">
            Your booking is created. Pay to confirm it.
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-cancel" onClick={closeModal}>
            Cancel
          </button>
          <button type="submit" className="btn-confirm" disabled={submitting}>
            {submitting ? "Processing..." : "Pay Now 🎉"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// The box shown after the payment request. The status words (PAID, PENDING...)
// are a guess: change them here if your backend uses different ones.
function PaymentResult({ court, booking, payment, onTryAgain, onClose }) {
  const status = String(payment.status || "PENDING").toUpperCase();
  const isPaid = ["PAID", "SUCCESS", "SETTLED", "COMPLETED"].includes(status);
  const isFailed = [
    "FAILED",
    "CANCELLED",
    "CANCELED",
    "EXPIRED",
    "REJECTED",
  ].includes(status);

  let title = "Payment pending";
  let text = "Your booking is saved. Complete the payment to confirm it.";
  if (isPaid) {
    title = "Payment successful";
    text = "Your court is booked. See you on the court!";
  } else if (isFailed) {
    title = "Payment failed";
    text =
      "Your booking is saved, but the payment did not go through. You can try again.";
  }

  return (
    <div className="result-card">
      <div className="modal-title">{title}</div>
      <p>{text}</p>

      <dl className="result-details">
        <div>
          <dt>Court</dt>
          <dd>{court.name}</dd>
        </div>
        {booking && booking.id && (
          <div>
            <dt>Booking ID</dt>
            <dd>{booking.id}</dd>
          </div>
        )}
        <div>
          <dt>Payment status</dt>
          <dd>{status}</dd>
        </div>
      </dl>

      <div className="modal-actions">
        {isFailed && (
          <button type="button" className="btn-confirm" onClick={onTryAgain}>
            Try payment again
          </button>
        )}
        <button type="button" className="btn-cancel" onClick={onClose}>
          Back to courts
        </button>
        <Link to="/" className="btn-cancel">
          Home
        </Link>
      </div>
    </div>
  );
}
