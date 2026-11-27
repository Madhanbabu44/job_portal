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
  const interviewing = applicants.filter(
    (a) => a.status === "Shortlisted" || a.status === "Interview",
  ).length;
  const offers = applicants.filter((a) => a.status === "Offer").length;

  return (
    <div className="hr-page">
      <div className="hr-page-head">
        <div>
          <h1>Welcome, {user.name}</h1>
          <p className="muted">
            Manage fresher openings, company profile, and candidate pipeline for{" "}
            <strong>{company?.name || "your company"}</strong>.
          </p>
        </div>
        <Button onClick={() => navigate(path("jobs"))}>+ Post new job</Button>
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

      <div className="hr-grid-2">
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
      </div>
    </div>
  );
}
