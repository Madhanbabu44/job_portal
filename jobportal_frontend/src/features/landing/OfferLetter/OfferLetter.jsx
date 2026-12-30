import { UserCheck, Target, MessageSquare, Sparkles } from "lucide-react";
import "./OfferLetter.css";

const STEPS_PREVIEW = [
    {
        Icon: UserCheck,
        title: "Build once, apply anywhere",
        text: "Add your degree, GitHub projects, and resume in under 3 minutes.",
    },
    {
        Icon: Target,
        title: "Instant skill-fit score",
        text: "Know how well your skills match the role before you click apply.",
    },
    {
        Icon: MessageSquare,
        title: "Direct recruiter updates",
        text: "Receive interview schedules and status changes straight from HR.",
    },
];

export default function OfferLetter() {
    return (
        <aside className="hero-panel" aria-label="FreshHire candidate journey">
            <div className="hero-panel-glow" aria-hidden="true" />
            <div className="hero-panel-card">
                <div className="hero-panel-head">
                    <span className="hero-panel-badge">
                        <Sparkles size={14} aria-hidden="true" />
                        <span>Smart Fresher Match</span>
                    </span>
                    <span className="hero-panel-live">Free for students</span>
                </div>

                <h3>What happens after you sign up</h3>

                <ul className="hero-panel-list">
                    {STEPS_PREVIEW.map(({ Icon, title, text }) => (
                        <li key={title} className="hero-panel-item">
                            <span className="hero-panel-icon" aria-hidden="true">
                                <Icon size={18} strokeWidth={2.1} />
                            </span>
                            <div>
                                <strong>{title}</strong>
                                <p>{text}</p>
                            </div>
                        </li>
                    ))}
                </ul>

                <div className="hero-panel-foot">
                    <span>No Agency Spam</span>
                    <span>·</span>
                    <span>Verified Companies</span>
                    <span>·</span>
                    <span>Instant Alerts</span>
                </div>
            </div>
        </aside>
    );
}
