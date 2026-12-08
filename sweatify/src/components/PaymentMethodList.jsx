// The payment options returned by GET /api/payment-methods (QRIS, GoPay, OVO...).
// Styles for .payment-methods and .pay-method are in pages/Booking.css.
//
//   methods  : [{ value: "QRIS", label: "QRIS" }, ...]
//   selected : the chosen method's value (or "")
export default function PaymentMethodList({
  methods,
  selected,
  onSelect,
  loading,
  error,
  onRetry,
}) {
  if (loading) return <p className="state-box">Loading payment methods...</p>;

  if (error) {
    return (
      <div className="state-box is-error">
        <p>Could not load payment methods: {error}</p>
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (methods.length === 0) {
    return <p className="state-box">No payment methods available right now.</p>;
  }

  return (
    <div className="payment-methods" role="radiogroup" aria-label="Payment method">
      {methods.map((method) => (
        <label
          key={method.value}
          className={`pay-method ${selected === method.value ? "selected" : ""}`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value={method.value}
            checked={selected === method.value}
            onChange={() => onSelect(method.value)}
          />
          <span>{method.label}</span>
        </label>
      ))}
    </div>
  );
}
