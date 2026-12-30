import { useNavigate } from "react-router-dom";
import { Code2, Send, Star, Target } from "lucide-react";
import useCandidate from "../../../hooks/useCandidate";
import StatCard from "../StatCard/StatCard";
import JobListCard from "../JobListCard/JobListCard";
import ProfileCompleteness from "../ProfileCompleteness/ProfileCompleteness";
import Button from "../../../components/common/Button/Button";
import { matchScore } from "../../../utils/match";
import { profilePercent } from "../../../utils/profile";
import "./Overview.css";

const TIPS = [
  "Read the job description twice and note the key skills.",
  "Practice explaining each project in two minutes.",
  "Revise JavaScript, React and SQL basics before interviews.",
  "Prepare two questions to ask the interviewer.",
];

export default function Overview() {
  const { profile, applications, ctx } = useCandidate();
  const navigate = useNavigate();
  const candidateName = typeof profile.name === "string" ? profile.name : "Candidate";
  const onView = (v) => navigate(ctx.path(v));

  const active = applications.filter((a) => a.status === "Shortlisted" || a.status === "Interview").length;
  const recommended = ctx.jobs
    .filter((j) => !ctx.appliedIds.includes(j.id))
    .sort((a, b) => matchScore(b.skills, ctx.skills).score - matchScore(a.skills, ctx.skills).score)
    .slice(0, 3);

  return (
    <div className="c-overview">
      <section className="c-overview-hero">
        <div className="c-overview-welcome">
          <span className="c-overview-kicker">Candidate Workspace</span>
          <h1>Welcome back, {candidateName.split(" ")[0]}</h1>
          <p className="muted">
            Track your active applications, review skill matches, and apply to verified fresher roles.
          </p>
          <div className="c-overview-cta-row">
            <Button onClick={() => onView("jobs")}>Browse fresher jobs</Button>
            <Button variant="ghost" onClick={() => onView("applications")}>View applications</Button>
          </div>
        </div>
        <ProfileCompleteness profile={profile} onEdit={() => onView("profile")} />
      </section>

      <div className="c-stats">
        <StatCard icon={<Send size={18} />} label="Applications" value={applications.length} />
        <StatCard icon={<Target size={18} />} label="Shortlisted / Interview" value={active} />
        <StatCard icon={<Star size={18} />} label="Saved jobs" value={ctx.savedIds.length} />
        <StatCard icon={<Code2 size={18} />} label="Profile strength" value={`${profilePercent(profile)}%`} />
      </div>

      <div className="c-overview-grid">
        <section>
          <div className="c-section-head">
            <h2>Recommended for you</h2>
            <Button variant="ghost" onClick={() => onView("jobs")}>See all jobs</Button>
          </div>
          <div className="c-list-col">
            {recommended.map((j) => <JobListCard key={j.id} job={j} ctx={ctx} />)}
          </div>
        </section>

        <aside className="c-overview-side">
          <section className="c-card">
            <h3>Interview readiness</h3>
            <ul className="c-tips">{TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
