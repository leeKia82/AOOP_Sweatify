import { sportIcon } from "../data/sports";

export default function SportFilter({ sports, selected, onSelect }) {
  return (
    <div className="sport-tabs" role="group" aria-label="Filter by sport">
      <button
        type="button"
        className={`sport-tab ${selected === "" ? "active" : ""}`}
        aria-pressed={selected === ""}
        onClick={() => onSelect("")}
      >
        🏆 All
      </button>

      {sports.map((sport) => (
        <button
          key={sport.value}
          type="button"
          className={`sport-tab ${selected === sport.value ? "active" : ""}`}
          aria-pressed={selected === sport.value}
          onClick={() => onSelect(sport.value)}
        >
          <span aria-hidden="true">{sportIcon(sport.label)}</span> {sport.label}
        </button>
      ))}
    </div>
  );
}
