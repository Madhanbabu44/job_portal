import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../../components/common/Button/Button";
import FormField from "../../../components/common/FormField/FormField";
import "./ApplyPanel.css";
import { Check, FileUser, TriangleExclamationPoint } from 'lucide-react'

export default function ApplyPanel({ job, profile, application, onSubmit, path }) {
  const [note, setNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (application) {
    return (
      <section className="c-card c-applied">
        <span aria-hidden="true"><Check size={24} color="green" /></span>
        <h3>You have applied</h3>
        <p className="muted">Applied on {application.on}. Current status: <strong>{application.status === "Rejected" ? "Not selected" : application.status}</strong></p>
        <Link className="btn btn-secondary" to={path("applications")}>Track application</Link>
      </section>
    );
  }

  return (
    <form
      className="c-card c-applypanel"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!confirmed || submitting) return;
        setSubmitting(true);
        setError("");
        try {
          await onSubmit(job, note);
        } catch (submitError) {
          setError(submitError.message || "Unable to submit your application.");
        } finally {
          setSubmitting(false);
        }
      }}
    >
      <h3>Apply for this job</h3>
      <div className="c-apply-box">
        <p>
          <strong>{profile.name}</strong> · {profile.email || "No email added"}
        </p>

        <p>
          {profile.resume ? (
            <>
              <FileUser size={24} />
              {profile.resume}
            </>
          ) : (
            <>
              <TriangleExclamationPoint size={16} />
              No resume uploaded yet.
            </>
          )}
        </p>

        <Link to={path("profile")}>Edit profile</Link>
      </div>
      <FormField id="apply-note" label="Cover note (optional)" multiline rows={4} value={note} onChange={setNote} placeholder="Why are you a good fit for this role?" />
      <label className="check"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} /> I confirm my profile details are correct</label>
      {error && <p role="alert" className="field-error">{error}</p>}
      <Button type="submit" disabled={!confirmed || submitting}>
        {submitting ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  );
}