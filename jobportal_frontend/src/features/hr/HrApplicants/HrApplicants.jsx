import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { UsersRound } from "lucide-react";
import Button from "../../../components/common/Button/Button";
import Chip from "../../../components/common/Chip/Chip";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
import { portalApi } from "../../../api";
import { APPLICATION_STATUSES } from "../../../constants";
import "../HrPages.css";

const FILTERS = ["All", ...APPLICATION_STATUSES];
const NEXT_STATUSES = {
  Applied: ["Shortlisted", "Rejected"],
  Shortlisted: ["Interview", "Rejected"],
  Interview: ["Offer", "Rejected"],
  Offer: [],
  Rejected: [],
};

export default function HrApplicants() {
  const { applicants, jobs, updateApplicantStatus } = useOutletContext();
  const [filter, setFilter] = useState("All");
  const [profiles, setProfiles] = useState({});
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [loadingProfileId, setLoadingProfileId] = useState("");
  const [profileError, setProfileError] = useState("");

  const shown = applicants.filter((a) => filter === "All" || a.status === filter);

  const toggleProfile = async (applicationId) => {
    if (selectedProfileId === applicationId) {
      setSelectedProfileId("");
      return;
    }
    setSelectedProfileId(applicationId);
    setProfileError("");
    if (profiles[applicationId]) return;
    setLoadingProfileId(applicationId);
    try {
      const profile = await portalApi.getApplicantProfile(applicationId);
      setProfiles((current) => ({ ...current, [applicationId]: profile }));
    } catch (error) {
      setProfileError(error.message || "Unable to load candidate profile.");
    } finally {
      setLoadingProfileId("");
    }
  };

  return (
    <div className="hr-page">
      <div className="hr-page-head">
        <div>
          <h1>Applicants</h1>
          <p className="muted">Review fresher applications and update their hiring stage.</p>
        </div>
      </div>

      <div className="hr-filter-pills" role="group" aria-label="Filter applicants by status">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={`hr-pill ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={<UsersRound size={24} />}
          title="No applicants in this stage"
          text="Try switching the status filter above."
          actionLabel="Show all"
          onAction={() => setFilter("All")}
        />
      ) : (
        <div className="hr-list">
          {shown.map((a) => {
            const job = jobs.find((j) => j.id === a.jobId);
            return (
              <article key={a.id} className="hr-card hr-applicant-card">
                <div className="hr-list-row">
                  <div>
                    <h3>{a.candidateName}</h3>
                    <p className="muted">
                      {a.candidateEmail} · Applied for <strong>{job?.title || `Job #${a.jobId}`}</strong> on {a.appliedOn}
                    </p>
                  </div>
                  <select
                    className="hr-status-select"
                    value={a.status}
                    aria-label={`Status for ${a.candidateName}`}
                    onChange={(e) => updateApplicantStatus(a.id, e.target.value)}
                  >
                    {[a.status, ...(NEXT_STATUSES[a.status] || [])].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {a.note && <p className="hr-applicant-note">Note: {a.note}</p>}

                <div className="hr-chips">
                  {(a.skills || []).map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={loadingProfileId === a.id}
                  onClick={() => toggleProfile(a.id)}
                >
                  {loadingProfileId === a.id
                    ? "Loading profile…"
                    : selectedProfileId === a.id
                      ? "Hide full profile"
                      : "View full profile"}
                </Button>
                {profileError && selectedProfileId === a.id && (
                  <p role="alert" className="field-error">{profileError}</p>
                )}
                {selectedProfileId === a.id && profiles[a.id] && (
                  <CandidateProfile
                    profile={profiles[a.id]}
                    resumeUrl={portalApi.applicantResumeUrl(a.id)}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CandidateProfile({ profile, resumeUrl }) {
  return (
    <section className="hr-card" aria-label={`${profile.name} full profile`}>
      <h3>Candidate profile</h3>
      <p><strong>{profile.name}</strong> · {profile.email}</p>
      {profile.headline && <p>{profile.headline}</p>}
      {(profile.phone || profile.location) && (
        <p className="muted">{[profile.phone, profile.location].filter(Boolean).join(" · ")}</p>
      )}
      {profile.about && <p>{profile.about}</p>}
      {(profile.degree || profile.college || profile.year || profile.cgpa) && (
        <p>
          <strong>Education:</strong>{" "}
          {[profile.degree, profile.college, profile.year, profile.cgpa]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      {profile.skills.length > 0 && (
        <div className="hr-chips">
          {profile.skills.map((skill) => <Chip key={skill}>{skill}</Chip>)}
        </div>
      )}
      {profile.projects.length > 0 && (
        <div>
          <strong>Projects</strong>
          <ul>
            {profile.projects.map((project) => (
              <li key={project.id}>
                <strong>{project.title}</strong>
                {project.description && ` — ${project.description}`}
                {project.link && <> · <a href={project.link} target="_blank" rel="noreferrer">View project</a></>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {(profile.github || profile.linkedin || profile.portfolio) && (
        <p>
          {[profile.github, profile.linkedin, profile.portfolio]
            .filter(Boolean)
            .map((url, index) => (
              <span key={url}>
                {index > 0 && " · "}
                <a href={url} target="_blank" rel="noreferrer">{url}</a>
              </span>
            ))}
        </p>
      )}
      {profile.resume && (
        <p><a href={resumeUrl}>Download resume: {profile.resume}</a></p>
      )}
      {profile.resumeSummary && (
        <p><strong>Resume summary:</strong> {profile.resumeSummary}</p>
      )}
    </section>
  );
}
