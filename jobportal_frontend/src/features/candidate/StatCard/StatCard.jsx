import "./StatCard.css";

export default function StatCard({ icon, label, value, hint }) {
  return (
    <div className="c-stat">
      <div className="c-stat-top">
        <p>{label}</p>
        <span className="c-stat-icon" aria-hidden="true">{icon}</span>
      </div>
      <strong>{value}</strong>
      {hint && <small className="muted">{hint}</small>}
    </div>
  );
}
