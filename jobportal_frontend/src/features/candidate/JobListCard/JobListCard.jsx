import Button from "../../../components/common/Button/Button";
import Chip from "../../../components/common/Chip/Chip";
import MatchBadge from "../MatchBadge/MatchBadge";
import { matchScore, postedLabel } from "../../../utils/match";
import "./JobListCard.css";
import { Star } from 'reicon-react'
export default function JobListCard({ job, ctx }) {
    const { score } = matchScore(job.skills, ctx.skills);
    const saved = ctx.savedIds.includes(job.id);
    const applied = ctx.appliedIds.includes(job.id);

    return (
        <article className="c-job">
            <span className="c-job-logo" style={{ background: job.color }}>
                {job.company[0]}
            </span>
            <div className="c-job-body">
                <div className="c-job-top">
                    <div>
                        <button className="c-job-title" onClick={() => ctx.open(job)}>
                            {job.title}
                        </button>
                        <p className="muted">
                            {job.company} · {job.location} · {job.mode}
                        </p>
                    </div>
                    <MatchBadge score={score} />
                </div>
                <div className="chips">
                    <Chip variant="accent">{job.type}</Chip>
                    <Chip>{job.payText}</Chip>
                    {job.skills.slice(0, 4).map((s) => (
                        <Chip key={s}>{s}</Chip>
                    ))}
                </div>
                <div className="c-job-foot">
                    <span className="muted">{postedLabel(job.posted)}</span>
                    <div className="c-job-actions">
                        <button
                            className="c-icon-btn"
                            aria-pressed={saved}
                            aria-label={saved ? "Remove from saved" : "Save job"}
                            onClick={() => ctx.save(job.id)}
                        >
                            {saved ? <Star size={12} weight="Filled" color="yellow" /> : <Star size={12} color="yellow" />}
                        </button>
                        <Button variant="ghost" onClick={() => ctx.open(job)}>
                            Details
                        </Button>
                        <Button
                            variant={applied ? "secondary" : "primary"}
                            onClick={() => !applied && ctx.apply(job)}
                        >
                            {applied ? "Applied" : "Apply now"}
                        </Button>
                    </div>
                </div>
            </div>
        </article>
    );
}
