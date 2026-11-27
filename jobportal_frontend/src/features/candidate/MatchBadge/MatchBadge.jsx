
import "./MatchBadge.css";

export default function MatchBadge({ score }) {
  const tier = score >= 75 ? "high" : score >= 50 ? "mid" : "low";
  return <span className={`c-match c-match-${tier}`}>{score}% match</span>;
}