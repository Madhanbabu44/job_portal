import Button from "../../../components/common/Button/Button";
import { profileChecklist, profilePercent } from "../../../utils/profile";
import "./ProfileCompleteness.css";

export default function ProfileCompleteness({ profile, onEdit }) {
  const percent = profilePercent(profile);
  const items = profileChecklist(profile);

  return (
    <section className="c-card c-completeness">
      <div className="c-completeness-top">
        <div className="c-ring" style={{ "--p": percent }}><span>{percent}%</span></div>
        <div>
          <h3>Profile strength</h3>
          <p className="muted">{percent === 100 ? "Your profile is complete." : "Complete profiles get noticed more."}</p>
        </div>
      </div>
      <ul className="c-todo">
        {items.map((i) => <li key={i.label} className={i.done ? "done" : ""}>{i.done ? "✅" : "⬜"} {i.label}</li>)}
      </ul>
      {onEdit && percent < 100 && <Button variant="secondary" onClick={onEdit}>Complete profile</Button>}
    </section>
  );
}