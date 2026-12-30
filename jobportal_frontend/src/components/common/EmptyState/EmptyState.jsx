import Button from "../Button/Button";
import "./EmptyState.css";

export default function EmptyState({ icon, title, text, actionLabel, onAction }) {
  return (
    <div className="c-empty">
      {icon && <span aria-hidden="true">{icon}</span>}
      <h3>{title}</h3>
      <p className="muted">{text}</p>
      {actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}