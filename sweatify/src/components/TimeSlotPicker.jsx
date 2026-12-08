// The grid of time buttons for the chosen date.
// Styles for .time-slots and .time-slot are in pages/Booking.css.
//
//   slots    : [{ value: "08:00", label: "08:00 - 09:00", available: true }, ...]
//   selected : the chosen slot's value (or "")
export default function TimeSlotPicker({
  slots,
  selected,
  onSelect,
  loading,
  error,
  onRetry,
}) {
  if (loading) return <p className="state-box">Loading time slots...</p>;

  if (error) {
    return (
      <div className="state-box is-error">
        <p>Could not load time slots: {error}</p>
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <p className="state-box">
        No time slots for this date. Try another date.
      </p>
    );
  }

  return (
    <div className="time-slots" role="group" aria-label="Available time slots">
      {slots.map((slot) => (
        <button
          key={slot.value}
          type="button"
          className={`time-slot ${selected === slot.value ? "selected" : ""} ${
            slot.available ? "" : "taken"
          }`}
          aria-pressed={selected === slot.value}
          disabled={!slot.available}
          // The button shows the start time; the title shows the full range.
          title={slot.available ? slot.label : `${slot.label} (booked)`}
          onClick={() => onSelect(slot.value)}
        >
          {String(slot.label || slot.value).split(" - ")[0].slice(0, 5)}
        </button>
      ))}
    </div>
  );
}
