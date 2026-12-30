import Avatar from "../../../components/common/Avatar/Avatar";
import NotificationBell from "../NotificationBell/NotificationBell";
import ThemeToggle from "../../../components/common/ThemeToggle/ThemeToggle";
import { Menu } from "lucide-react";
import "./TopBar.css";

export default function TopBar({ bell, name, photo, onMenu }) {
  return (
    <header className="c-topbar">
      <div className="c-top-left">
        <button className="c-menu-btn" aria-label="Open menu" onClick={onMenu}><Menu size={20} aria-hidden="true" /></button>
        <span className="logo c-top-logo">Fresh<span>Hire</span></span>
      </div>
      <div className="c-top-right">
        <ThemeToggle />
        <NotificationBell {...bell} />
        <Avatar name={name} photo={photo} size={36} />
        <span className="c-user-name">{name}</span>
      </div>
    </header>
  );
}