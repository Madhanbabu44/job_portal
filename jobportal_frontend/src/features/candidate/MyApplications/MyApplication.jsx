import { useState } from "react";
import { Inbox } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useCandidate from "../../../hooks/useCandidate";
import ApplicationCard from "../ApplicationCard/ApplicationCard";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
import "./MyApplication.css";

const APP_FILTERS = ["All", "Applied", "Shortlisted", "Interview", "Offer", "Rejected"];

export default function MyApplications() {
  const { applications, ctx, withdraw, updateApplicationNote } = useCandidate();
  const navigate = useNavigate();
  const onOpen = ctx.open;
  const onWithdraw = withdraw;
  const onBrowse = () => navigate(ctx.path("jobs"));

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const countOf = (f) => (f === "All" ? applications.length : applications.filter((a) => a.status === f).length);

  const q = search.trim().toLowerCase();
  const shown = applications
    .map((a) => ({ application: a, job: ctx.jobs.find((j) => String(j.id) === String(a.jobId)) }))
    .filter(({ job }) => Boolean(job))
    .filter(({ application }) => filter === "All" || application.status === filter)
    .filter(({ job }) => !q || `${job.title} ${job.company} ${job.location}`.toLowerCase().includes(q));

  const activeCount = applications.filter((a) => a.status === "Shortlisted" || a.status === "Interview").length;
  const offerCount = applications.filter((a) => a.status === "Offer").length;
  const respondedCount = applications.filter((a) => a.status !== "Applied").length;
  const responseRate = applications.length ? Math.round((respondedCount / applications.length) * 100) : 0;

  return (
    <>
      <div className="c-page-head">
        <h1>My applications</h1>
        <p className="muted">Track every application from Applied to Offer, add prep notes, and view timelines.</p>
      </div>

      {applications.length > 0 && (
        <div className="c-app-stats">
          <div className="c-app-stat">
            <span className="muted">Total applied</span>
            <strong>{applications.length}</strong>
          </div>
          <div className="c-app-stat">
            <span className="muted">In progress</span>
            <strong>{activeCount}</strong>
          </div>
          <div className="c-app-stat">
            <span className="muted">Offers</span>
            <strong>{offerCount}</strong>
          </div>
          <div className="c-app-stat">
            <span className="muted">Response rate</span>
            <strong>{responseRate}%</strong>
          </div>
        </div>
      )}

      <div className="c-app-controls">
        <div className="c-pills c-app-filters" role="group" aria-label="Filter by status">
          {APP_FILTERS.map((f) => (
            <button key={f} className="c-pill" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f} ({countOf(f)})</button>
          ))}
        </div>
        {applications.length > 0 && (
          <input
            className="c-app-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or role..."
            aria-label="Search applications"
          />
        )}
      </div>

      {shown.length === 0
        ? <EmptyState icon={<Inbox size={28} />} title={applications.length === 0 ? "Nothing here yet" : "No matching applications"} text={applications.length === 0 ? "Applications you submit will show up here." : "Try clearing your search or switching status filter."} actionLabel={applications.length === 0 ? "Find jobs" : "Show all"} onAction={applications.length === 0 ? onBrowse : () => { setFilter("All"); setSearch(""); }} />
        : <div className="c-app-list">{shown.map(({ application, job }) => <ApplicationCard key={application.jobId} application={application} job={job} onOpen={onOpen} onWithdraw={onWithdraw} onUpdateNote={updateApplicationNote} />)}</div>}
    </>
  );
}