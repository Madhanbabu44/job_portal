import { useState } from "react";
import { X } from "lucide-react";
import Chip from "../../../components/common/Chip/Chip";
import "./SkillInput.css";

const SUGGESTED_SKILLS = ["Git", "TypeScript", "Tailwind CSS", "Python", "Java", "Docker", "REST APIs", "Testing", "Linux", "Redux"];

export default function SkillInput({ skills, onChange }) {
  const [text, setText] = useState("");

  const add = (raw) => {
    const value = raw.trim();
    if (!value || skills.some((s) => s.toLowerCase() === value.toLowerCase())) return setText("");
    onChange([...skills, value]);
    setText("");
  };

  return (
    <div className="c-skills">
      <div className="c-tags">
        {skills.map((s) => (
          <span key={s} className="c-tag">{s}<button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(skills.filter((x) => x !== s))}><X size={14} aria-hidden="true" /></button></span>
        ))}
      </div>
      <input
        className="c-skill-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(text); } }}
        placeholder="Type a skill and press Enter"
        aria-label="Add a skill"
      />
      <p className="muted">Suggestions</p>
      <div className="chips c-suggest">
        {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).slice(0, 8).map((s) => <Chip key={s} onClick={() => add(s)}>+ {s}</Chip>)}
      </div>
    </div>
  );
}