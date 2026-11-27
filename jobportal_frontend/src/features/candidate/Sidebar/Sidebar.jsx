import { NavLink } from "react-router-dom";
import Button from "../../../components/common/Button/Button";
import Avatar from "../../../components/common/Avatar/Avatar";
import "./Sidebar.css";

const SIDE_LINKS = [
    { path: "", label: "Overview", icon: "🏠", end: true },
    { path: "jobs", label: "Find jobs", icon: "🔎" },
    { path: "companies", label: "Companies", icon: "🏢" },
    { path: "interviews", label: "Interviews", icon: "💬" },
    { path: "saved", label: "Saved jobs", icon: "⭐", count: "saved" },
    { path: "applications", label: "Applications", icon: "📨", count: "applications" },
    { path: "profile", label: "My profile", icon: "👤" },
];

export default function Sidebar({ counts, name, photo, basePath, open, onClose, onLogout }) {
    return (
        <aside className={`c-sidebar ${open ? "open" : ""}`} aria-label="Main menu">
            <div className="c-side-top">
                <span className="logo">Fresh<span>Hire</span></span>
                <button className="c-side-close" aria-label="Close menu" onClick={onClose}>✕</button>
            </div>
            <nav className="c-side-nav">
                {SIDE_LINKS.map((l) => (
                    <NavLink key={l.path} to={l.path ? `${basePath}/${l.path}` : basePath} end={l.end} className="c-side-link">
                        <span className="c-side-icon" aria-hidden="true">{l.icon}</span>
                        {l.label}
                        {l.count && counts[l.count] > 0 && <span className="c-count">{counts[l.count]}</span>}
                    </NavLink>
                ))}
            </nav>
            <div className="c-side-user">
                <div className="c-side-profile">
                    <Avatar name={name} photo={photo} size={40} />
                    <div><strong>{name}</strong><small>Fresher</small></div>
                </div>
                <Button variant="ghost" onClick={onLogout}>Log out</Button>
            </div>
        </aside>
    );
}