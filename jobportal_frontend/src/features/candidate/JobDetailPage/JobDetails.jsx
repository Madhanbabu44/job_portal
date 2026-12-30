import { Link, useParams, useNavigate } from "react-router-dom";
import Button from "../../../components/common/Button/Button";
import Chip from "../../../components/common/Chip/Chip";
import MatchBadge from "../MatchBadge/MatchBadge";
import ApplyPanel from "../ApplyPanel/ApplyPanel";
import SimilarJobs from "../SimilarJobs/SimilarJobs";
import CompanyInfoCard from "../CompanyInfoCard/CompanyInfoCard";
import HrContactCard from "../HrContactCard/HrContactCard";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
import useCandidate from "../../../hooks/useCandidate";
import { getJobExtras } from "../../../api";
import { matchScore, postedLabel } from "../../../utils/match";
import "./JobDetails.css";
import { Bookmark, BookmarkCheck, Check, SearchX } from "lucide-react";
export default function JobDetailPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { ctx, profile, applications, submitApplication } = useCandidate();
  const job = ctx.jobs.find((j) => String(j.id) === jobId);

  if (!job) {
    return (
      <EmptyState
        icon={<SearchX size={24} />}
        title="Job not found"
        text="This job may have been removed."
        actionLabel="Browse jobs"
        onAction={() => navigate(ctx.path("jobs"))}
      />
    );
  }

  const company = ctx.companies.find((c) => c.name === job.company);
  const extra = getJobExtras(job);
  const gets = [job.payText, ...extra.perks, ...(company ? company.perks : [])];
  const facts = [
    ["Job type", job.type],
    ["Experience", extra.experience],
    ["Education", extra.education],
    ["Work mode", job.mode],
    ["Location", job.location],
    ["Salary", job.payText],
    ["Openings", job.openings],
    ["Apply before", extra.deadline],
  ];
  const { score, have, missing } = matchScore(job.skills, ctx.skills);
  const saved = ctx.savedIds.includes(job.id);
  const application = applications.find((a) => String(a.jobId) === String(job.id));

  return (
    <>
      <nav className="c-crumbs" aria-label="Breadcrumb">
        <Link to={ctx.path("jobs")}>← Back to jobs</Link>
      </nav>

      <div className="c-jd">
        <article className="c-card c-jd-main">
          <header className="c-jd-head">
            <div className="c-jd-title">
              <span className="c-job-logo" style={{ background: job.color }}>
                {job.company[0]}
              </span>
              <div>
                <h1>{job.title}</h1>
                <p className="muted">
                  {job.company} · {job.location} · {job.mode}
                </p>
              </div>
            </div>
            <Button variant="ghost" onClick={() => ctx.save(job.id)}>
              {saved ? <><BookmarkCheck size={16} aria-hidden="true" /> Saved</> : <><Bookmark size={16} aria-hidden="true" /> Save</>}
            </Button>
          </header>

          <div className="chips">
            <MatchBadge score={score} />
            <Chip variant="accent">{job.type}</Chip>
            <Chip>{job.payText}</Chip>
            <Chip>{postedLabel(job.posted)}</Chip>
          </div>

          <h3>Job details</h3>
          <dl className="c-fact-grid">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <h3>About the role</h3>
          <p>{job.about}</p>

          <h3>What we look for</h3>
          <ul>
            {job.requirements.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>

          <h3>Eligibility</h3>
          <ul>
            {extra.eligibility.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>

          <h3>What you get</h3>
          <ul>
            {gets.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>

          <h3>
            Your skill match ({have.length} of {job.skills.length})
          </h3>
          <div>
            {have.map((s) => (
              <span key={s} className="c-skill c-skill-have">
                <Check size={14} aria-hidden="true" /> {s}
              </span>
            ))}
            {missing.map((s) => (
              <span key={s} className="c-skill c-skill-miss">
                + {s}
              </span>
            ))}
          </div>
          {missing.length > 0 && (
            <p className="muted">
              Add the missing skills to your profile if you know them, or learn
              them to raise your match.
            </p>
          )}
        </article>

        <aside className="c-jd-side">
          <ApplyPanel
            key={job.id}
            job={job}
            profile={profile}
            application={application}
            onSubmit={submitApplication}
            path={ctx.path}
          />
          {company && <CompanyInfoCard company={company} ctx={ctx} />}
          {company?.hr?.name && <HrContactCard hr={company.hr} />}
        </aside>
      </div>

      <SimilarJobs job={job} ctx={ctx} />
    </>
  );
}
