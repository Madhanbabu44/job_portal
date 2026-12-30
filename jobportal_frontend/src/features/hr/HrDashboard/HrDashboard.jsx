import { useOutletContext, useNavigate } from "react-router-dom";
import Button from "../../../components/common/Button/Button";
import Chip from "../../../components/common/Chip/Chip";
import { getPortalPath } from "../../../routes/routePaths";
import "../HrPages.css";

export default function HrDashboard() {
  const { user, company, jobs, applicants } = useOutletContext();
  const navigate = useNavigate();
  const path = (child = "") => getPortalPath(user, child);

  const companyJobs = jobs.filter(
    (j) => !company?.name || j.company.toLowerCase() === company.name.toLowerCase(),
  );
  const applied = applicants.filter((a) => a.status === "Applied").length;
  const interviewing = applicants.filter(
    (a) => a.status === "Shortlisted" || a.status === "Interview",
  ).length;
  const offers = applicants.filter((a) => a.status === "Offer").length;
  const total = applicants.length || 1;

  return (
    <div className="hr-page">
      <div className="hr-page-head">
        <div>
          <span className="hr-kicker">Recruiter Workspace</span>
          <h1>Welcome, {user.name}</h1>
          <p className="muted">
            Manage fresher openings, company profile, and candidate pipeline for{" "}
            <strong>{company?.name || "your company"}</strong>.
          </p>
        </div>
        <div className="hr-head-actions">
          <Button variant="ghost" onClick={() => navigate(path("applicants"))}>
            Review applicants
          </Button>
          <Button onClick={() => navigate(path("jobs"))}>+ Post new job</Button>
        </div>
      </div>

      <div className="hr-kpis">
        <div className="hr-card hr-kpi">
          <span className="muted">Open roles</span>
          <strong>{companyJobs.length}</strong>
        </div>
        <div className="hr-card hr-kpi">
          <span className="muted">Total applicants</span>
          <strong>{applicants.length}</strong>
        </div>
        <div className="hr-card hr-kpi">
          <span className="muted">Shortlisted / Interview</span>
          <strong>{interviewing}</strong>
        </div>
        <div className="hr-card hr-kpi">
          <span className="muted">Offers rolled out</span>
          <strong>{offers}</strong>
        </div>
      </div>

      <section className="hr-card hr-pipeline-card" aria-label="Applicant pipeline breakdown">
        <div className="hr-section-head">
          <h3>Pipeline breakdown</h3>
          <span className="muted">{applicants.length} total candidates</span>
        </div>
        <div className="hr-pipeline-bar">
          <span className="seg-applied" style={{ width: `${(applied / total) * 100}%` }} title={`Applied: ${applied}`} />
          <span className="seg-interview" style={{ width: `${(interviewing / total) * 100}%` }} title={`Shortlisted/Interview: ${interviewing}`} />
          <span className="seg-offer" style={{ width: `${(offers / total) * 100}%` }} title={`Offer: ${offers}`} />
        </div>
        <div className="hr-pipeline-legend">
          <span><i className="dot-applied" /> Applied ({applied})</span>
          <span><i className="dot-interview" /> Shortlisted / Interview ({interviewing})</span>
          <span><i className="dot-offer" /> Offer ({offers})</span>
        </div>
      </section>

      <div className="hr-grid-2">
        <section className="hr-card">
          <div className="hr-section-head">
            <h3>Recent applicants</h3>
            <Button variant="ghost" onClick={() => navigate(path("applicants"))}>
              Review all
            </Button>
          </div>
          <div className="hr-list">
            {applicants.slice(0, 4).map((a) => (
              <div key={a.id} className="hr-list-row">
                <div>
                  <strong>{a.candidateName}</strong>
                  <p className="muted">{a.candidateEmail} · {a.appliedOn}</p>
                </div>
                <span className={`hr-status hr-status-${a.status}`}>{a.status}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="hr-card">
          <div className="hr-section-head">
            <h3>Active fresher openings</h3>
            <Button variant="ghost" onClick={() => navigate(path("jobs"))}>
              Manage all
            </Button>
          </div>
          <div className="hr-list">
            {companyJobs.slice(0, 4).map((job) => (
              <div key={job.id} className="hr-list-row">
                <div>
                  <strong>{job.title}</strong>
                  <p className="muted">
                    {job.location} · {job.mode} · {job.payText}
                  </p>
                </div>
                <Chip variant="accent">{job.type}</Chip>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
