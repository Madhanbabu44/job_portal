import "./Toast.css";

export default function Toast({ message }) {
  if (!message) return null;
  return <div className="c-toast" role="status">{message}</div>;
}