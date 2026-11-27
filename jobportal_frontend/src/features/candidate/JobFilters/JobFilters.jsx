import Button from "../../../components/common/Button/Button";
import "./JobFilters.css";

const JOB_TYPES = ["Full-time", "Trainee", "Internship"];
const WORK_MODES = ["Onsite", "Hybrid", "Remote"];

export default function JobFilters({ filters, onChange, onReset, skills }) {
  const toggle = (key, value) => {
    const list = filters[key];
    onChange({
      ...filters,
      [key]: list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value],
    });
  };

  return (
    <aside className="c-card c-filters" aria-label="Filters">
      <div className="c-filters-head">
        <h3>Filters</h3>
        <button className="link-btn" onClick={onReset}>
          Reset
        </button>
      </div>
      <div className="c-fgroup">
        <h4>Job type</h4>
        {JOB_TYPES.map((t) => (
          <label key={t} className="check">
            <input
              type="checkbox"
              checked={filters.types.includes(t)}
              onChange={() => toggle("types", t)}
            />{" "}
            {t}
          </label>
        ))}
      </div>
      <div className="c-fgroup">
        <h4>Work mode</h4>
        {WORK_MODES.map((m) => (
          <label key={m} className="check">
            <input
              type="checkbox"
              checked={filters.modes.includes(m)}
              onChange={() => toggle("modes", m)}
            />{" "}
            {m}
          </label>
        ))}
      </div>
      <div className="c-fgroup">
        <h4>
          Minimum salary:
          {filters.minLpa === 0 ? "Any" : `₹${filters.minLpa}+ LPA`}
        </h4>
        <input
          className="c-range"
          type="range"
          min="0"
          max="9"
          step="1"
          value={filters.minLpa}
          onChange={(e) =>
            onChange({ ...filters, minLpa: Number(e.target.value) })
          }
          aria-label="Minimum salary in LPA"
        />
      </div>
      <div className="c-fgroup">
        <h4>Skills</h4>
        <div className="c-pills">
          {skills.map((s) => (
            <button
              key={s}
              type="button"
              className="c-pill"
              aria-pressed={filters.skills.includes(s)}
              onClick={() => toggle("skills", s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <Button variant="secondary" onClick={onReset}>
        Clear all filters
      </Button>
    </aside>
  );
}
