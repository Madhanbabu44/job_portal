import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import Button from "../../../components/common/Button/Button";
import Chip from "../../../components/common/Chip/Chip";
import FormField from "../../../components/common/FormField/FormField";
import { JOB_TYPES, WORK_MODES } from "../../../constants";
import "../HrPages.css";

const INITIAL_FORM = {
  title: "",
  location: "Chennai",
  type: "Full-time",
  mode: "Hybrid",
  lpa: "5",
  maxLpa: "7",
  skills: "React, JavaScript, CSS",
  about: "",
};

export default function HrJobs() {
  const { company, jobs, applicants, createJob, deleteJob } = useOutletContext();
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  const setField = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      setError("Please enter a job title (at least 3 characters).");
      return;
    }
    if (Number(form.maxLpa) < Number(form.lpa)) {
      setError("Maximum salary must be greater than or equal to minimum salary.");
      return;
    }
    setError("");
    try {
      await createJob({
        title: form.title.trim(),
        location: form.location.trim() || "Remote",
        type: form.type,
        mode: form.mode,
        salaryMin: Number(form.lpa) || 4,
        salaryMax: Number(form.maxLpa) || Number(form.lpa) || 4,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        about:
          form.about.trim() ||
          "Exciting fresher opportunity to work directly with our engineering team on production features.",
      });
      setForm(INITIAL_FORM);
    } catch (submitError) {
      setError(submitError.message || "Unable to publish this job.");
    }
  };

  const companyJobs = jobs.filter(
    (j) =>
      j.isCustom ||
      !company?.name ||
      j.company.toLowerCase() === company.name.toLowerCase(),
  );

  return (
    <div className="hr-page">
      <div className="hr-page-head">
        <div>
          <h1>Create & manage jobs</h1>
          <p className="muted">
            Jobs posted here are saved and immediately visible in the Candidate job board.
          </p>
        </div>
      </div>

      <div className="hr-jobs-grid">
        <form className="hr-card hr-form" onSubmit={handleSubmit}>
          <h3>Post a new fresher job</h3>
          <FormField
            id="hr-job-title"
            label="Job title"
            value={form.title}
            onChange={setField("title")}
            placeholder="e.g. Junior React Developer"
            error={error}
          />

          <FormField
            id="hr-job-loc"
            label="Location"
            value={form.location}
            onChange={setField("location")}
            placeholder="Chennai, Bengaluru, Remote"
          />

          <div className="hr-form-row">
            <FormField
              id="hr-job-lpa"
              label="Min LPA (number)"
              type="number"
              value={form.lpa}
              onChange={setField("lpa")}
            />
            <FormField
              id="hr-job-max-lpa"
              label="Max LPA (number)"
              type="number"
              value={form.maxLpa}
              onChange={setField("maxLpa")}
            />
          </div>

          <div className="hr-form-row">
            <div className="hr-select-group">
              <label htmlFor="hr-job-type">Job type</label>
              <select
                id="hr-job-type"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="hr-select-group">
              <label htmlFor="hr-job-mode">Work mode</label>
              <select
                id="hr-job-mode"
                value={form.mode}
                onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}
              >
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <FormField
            id="hr-job-skills"
            label="Required skills (comma-separated)"
            value={form.skills}
            onChange={setField("skills")}
            placeholder="React, JavaScript, CSS"
          />

          <div className="hr-select-group">
            <label htmlFor="hr-job-about">Role summary</label>
            <textarea
              id="hr-job-about"
              rows={3}
              value={form.about}
              onChange={(e) => setForm((f) => ({ ...f, about: e.target.value }))}
              placeholder="Describe what the fresher will build and learn..."
            />
          </div>

          <Button type="submit">Publish job</Button>
        </form>

        <section className="hr-card">
          <h3>Posted jobs ({companyJobs.length})</h3>
          <div className="hr-list">
            {companyJobs.map((job) => {
              const count = applicants.filter((a) => a.jobId === job.id).length;
              return (
                <article key={job.id} className="hr-job-item">
                  <div className="hr-list-row">
                    <div>
                      <strong>{job.title}</strong>
                      <p className="muted">
                            {job.company} · {job.location} · {job.mode} · {job.payText}
                      </p>
                    </div>
                    <div className="hr-job-actions">
                      <Chip variant="accent">{job.type}</Chip>
                      {job.isCustom && (
                        <Button variant="ghost" onClick={() => deleteJob(job.id)}>
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="hr-job-meta">
                    <div className="hr-chips">
                      {job.skills.map((s) => (
                        <Chip key={s}>{s}</Chip>
                      ))}
                    </div>
                    <span className="muted">{job.applicantCount || count} applicant{(job.applicantCount || count) === 1 ? "" : "s"}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
