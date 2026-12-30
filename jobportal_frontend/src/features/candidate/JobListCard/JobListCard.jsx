import Button from "../../../components/common/Button/Button";
import Chip from "../../../components/common/Chip/Chip";
import MatchBadge from "../MatchBadge/MatchBadge";
import { matchScore, postedLabel } from "../../../utils/match";
import "./JobListCard.css";
import { Star } from 'reicon-react';

export default function JobListCard({ job, ctx }) {
    const { score } = matchScore(job.skills, ctx.skills);
    const saved = ctx.savedIds.includes(job.id);
    const applied = ctx.appliedIds.includes(job.id);

    return (
        <article className="c-job">
            <div className="c-job-head">
                <div className="c-job-company">
                    <span className="c-job-logo" style={{ background: job.color }}>
                        {job.company[0]}
                    </span>
                    <div>
                        <strong className="c-job-company-name">{job.company}</strong>
                        <p className="muted c-job-meta-line">
                            {job.location} · {job.mode}
                        </p>
                    </div>
                </div>
                <div className="c-job-head-right">
                    <MatchBadge score={score} />
                    <button
                        className="c-icon-btn"
                        aria-pressed={saved}
                        aria-label={saved ? "Remove from saved" : "Save job"}
                        onClick={() => ctx.save(job.id)}
                    >
                        {saved ? <Star size={14} weight="Filled" color="currentColor" /> : <Star size={14} color="currentColor" />}
                    </button>
                </div>
            </div>

            <div className="c-job-body">
                <button className="c-job-title" onClick={() => ctx.open(job)}>
                    {job.title}
                </button>
                <div className="chips">
                    <Chip variant="accent">{job.type}</Chip>
                    <Chip>{job.payText}</Chip>
                    {job.skills.slice(0, 4).map((s) => (
                        <Chip key={s}>{s}</Chip>
                    ))}
                </div>
            </div>

            <div className="c-job-foot">
                <span className="muted">{postedLabel(job.posted)}</span>
                <div className="c-job-actions">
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
        </article>
    );
}
