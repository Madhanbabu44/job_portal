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

            <div className="job-top">
                <span
                    className="job-logo"
                    style={{ background: color }}
                >
                    {company[0]}
                </span>

                <div>
                    <h3>{title}</h3>
                    <p className="muted">
                        {company} · {location}
                    </p>
                </div>
            </div>

            <div className="chips">
                <div data-aos="zoom-in">
                    <Chip variant="accent">{type}</Chip>
                </div>

                {skills.map((s, index) => (
                    <div
                        key={s}
                        data-aos="fade-up"
                        data-aos-delay={index * 100}
                    >
                        <Chip>{s}</Chip>
                    </div>
                ))}
            </div>

            <div className="job-bottom">
                <strong className="job-pay">{pay}</strong>

                <Button variant="ghost" onClick={onApply}>
                    Apply
                </Button>
            </div>

        </article>
    );
}