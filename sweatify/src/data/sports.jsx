const sports = [
  { name: "Badminton", icon: "🏸", color: "lime", tint: "rgba(200, 245, 66, 0.08)" },
  { name: "Tennis", icon: "🎾", color: "sky", tint: "rgba(0, 194, 255, 0.08)" },
  { name: "Padel", icon: "🏓", color: "violet", tint: "rgba(123, 47, 255, 0.08)" },
  { name: "Futsal", icon: "⚽", color: "orange", tint: "rgba(255, 92, 26, 0.08)" },
  { name: "Basketball", icon: "🏀", color: "pink", tint: "rgba(255, 45, 120, 0.08)" },
  { name: "Football", icon: "⚽", color: "teal", tint: "rgba(0, 229, 195, 0.08)" },
];

function findSport(name) {
  return sports.find(
    (s) => s.name.toLowerCase() === String(name || "").toLowerCase(),
  );
}

export function sportIcon(name) {
  const found = findSport(name);
  return found ? found.icon : "🏟️";
}
export function sportTint(name) {
  const found = findSport(name);
  return found ? found.tint : "rgba(255, 255, 255, 0.04)";
}

export default sports;
