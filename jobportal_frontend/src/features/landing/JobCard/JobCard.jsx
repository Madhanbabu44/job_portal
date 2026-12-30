import Button from "../../../components/common/Button/Button";
import Chip from "../../../components/common/Chip/Chip";
import "./JobCard.css";

export default function JobCard({
    title,
    company,
    location,
    type,
    pay,
    skills,
    color,
    onApply
}) {
    return (
        <article className="job-card">
            <div className="job-head">
                <div className="job-company-wrap">
                    <span
                        className="job-logo"
                        style={{ background: color }}
                    >
                        {company[0]}
                    </span>
                    <div>
                        <strong className="job-company-name">{company}</strong>
                        <p className="muted job-location">{location}</p>
                    </div>
                </div>
                <strong className="job-pay-badge">{pay}</strong>
            </div>

            <div className="job-body">
                <h3>{title}</h3>
                <div className="chips">
                    <Chip variant="accent">{type}</Chip>
                    {skills.map((s) => (
                        <Chip key={s}>{s}</Chip>
                    ))}
                </div>
            </div>

            <div className="job-bottom">
                <span className="job-exp-tag">0–1 YR // FRESHER</span>
                <Button variant="primary" onClick={onApply}>
                    Apply →
                </Button>
            </div>
        </article>
    );
}
