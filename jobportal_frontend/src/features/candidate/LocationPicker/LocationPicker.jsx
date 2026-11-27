import { useState, useEffect, useRef } from "react";
import "./LocationPicker.css";

export default function LocationPicker({ options, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const toggle = (loc) => onChange(selected.includes(loc) ? selected.filter((x) => x !== loc) : [...selected, loc]);
  const label = selected.length === 0 ? "All locations" : selected.length <= 2 ? selected.join(", ") : `${selected.length} locations`;

  return (
    <div className="c-loc" ref={ref}>
      <button type="button" className="c-loc-btn" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span> {label}</span><span aria-hidden="true"></span>
      </button>
      {open && (
        <div className="c-loc-panel" role="group" aria-label="Choose locations">
          {options.map((o) => (
            <label key={o} className="check"><input type="checkbox" checked={selected.includes(o)} onChange={() => toggle(o)} /> {o}</label>
          ))}
          <div className="c-loc-actions">
            <button type="button" className="link-btn" onClick={() => onChange([])}>Clear</button>
            <button type="button" className="link-btn" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}