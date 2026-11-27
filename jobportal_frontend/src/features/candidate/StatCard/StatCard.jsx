import "./StatCard.css";

export default function StatCard({ icon, label, value, hint }) {
  return (
    <div className="c-stat">
      <span className="c-stat-icon" aria-hidden="true">{icon}</span>
      <div>
        <strong>{value}</strong>
        <p>{label}</p>
        {hint && <small className="muted">{hint}</small>}
      </div>
    </div>
  );
}