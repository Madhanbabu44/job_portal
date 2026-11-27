import { useEffect } from "react";
import "./Modal.css";

export default function Modal({ onClose, label, width = 880, children }) {
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        const prev = document.body.style.overflow;
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [onClose]);

    return (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal" style={{ width: `min(${width}px, 100%)` }} role="dialog" aria-modal="true" aria-label={label}>
                <button className="modal-close" aria-label="Close" onClick={onClose}>x</button>
                {children}
            </div>
        </div>
    );
}