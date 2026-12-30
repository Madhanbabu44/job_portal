import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Briefcase, ClipboardCheck, Info } from "lucide-react";
import { timeAgo } from "../../../utils/time";
import "./NotificationBell.css";

const ICONS = {
    job: Briefcase,
    job_alert: Briefcase,
    status: ClipboardCheck,
    status_update: ClipboardCheck,
    info: Info,
};

export default function NotificationBell({ items, onReadAll, onReadOne, onSimulateJob, onSimulateStatus }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const navigate = useNavigate();
    const unread = items.filter((n) => !n.read).length;

    useEffect(() => {
        const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    const go = (n) => { onReadOne(n.id); setOpen(false); navigate(n.to); };

    return (
        <div className="c-bell-wrap" ref={ref}>
            <button className="c-bell" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={() => setOpen(!open)}>
                <Bell size={18} aria-hidden="true" />
                {unread > 0 && <span className="c-bell-dot">{unread}</span>}
            </button>
            {open && (
                <div className="c-notif" role="region" aria-label="Notifications">
                    <div className="c-notif-head">
                        <strong>Notifications</strong>
                        <button className="link-btn" onClick={onReadAll} disabled={unread === 0}>Mark all read</button>
                    </div>
                    <div className="c-notif-list">
                        {items.length === 0 && <p className="c-notif-empty muted">No notifications yet.</p>}
                        {items.map((n) => {
                            const Icon = ICONS[n.kind] || Bell;
                            return (
                                <button key={n.id} className={`c-notif-item ${n.read ? "" : "unread"}`} onClick={() => go(n)}>
                                    <span className="c-notif-icon" aria-hidden="true"><Icon size={18} /></span>
                                    <span>{n.text}<small>{timeAgo(n.at)}</small></span>
                                </button>
                            );
                        })}
                    </div>
                    <div className="c-notif-demo">
                        <span className="muted">Demo only (no backend yet): simulate alerts</span>
                        <div>
                            <button className="c-pill" onClick={onSimulateJob}>Followed company posts a job</button>
                            <button className="c-pill" onClick={onSimulateStatus}>Application status changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}