import { NavLink } from "react-router-dom";
import { Bookmark, Building2, House, MessageSquare, Search, Send, UserRound, X } from "lucide-react";
import Button from "../../../components/common/Button/Button";
import Avatar from "../../../components/common/Avatar/Avatar";
import "./Sidebar.css";

const SIDE_LINKS = [
    { path: "", label: "Overview", icon: House, end: true },
    { path: "jobs", label: "Find jobs", icon: Search },
    { path: "companies", label: "Companies", icon: Building2 },
    { path: "interviews", label: "Interviews", icon: MessageSquare },
    { path: "saved", label: "Saved jobs", icon: Bookmark, count: "saved" },
    { path: "applications", label: "Applications", icon: Send, count: "applications" },
    { path: "profile", label: "My profile", icon: UserRound },
];

export default function Sidebar({ counts, name, photo, basePath, open, onClose, onLogout }) {
    return (
        <aside className={`c-sidebar ${open ? "open" : ""}`} aria-label="Main menu">
            <div className="c-side-top">
                <span className="logo">Fresh<span>Hire</span></span>
                <button className="c-side-close" aria-label="Close menu" onClick={onClose}><X size={18} aria-hidden="true" /></button>
            </div>
            <nav className="c-side-nav">
                {SIDE_LINKS.map(({ path, label, icon: Icon, end, count }) => (
                    <NavLink key={path} to={path ? `${basePath}/${path}` : basePath} end={end} className="c-side-link">
                        <span className="c-side-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.8} /></span>
                        {label}
                        {count && counts[count] > 0 && <span className="c-count">{counts[count]}</span>}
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