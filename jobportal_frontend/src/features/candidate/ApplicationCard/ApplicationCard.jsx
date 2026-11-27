import { useState } from "react";
import Button from "../../../components/common/Button/Button";
import "./ApplicationCard.css";

const STATUS_FLOW = ["Applied", "Shortlisted", "Interview", "Offer"];

const ApplicationCard = ({ application, job, onOpen, onWithdraw, onUpdateNote }) => {
  const rejected = application.status === "Rejected";
  const reached = STATUS_FLOW.indexOf(application.status);
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(application.note || "");
  const [showTimeline, setShowTimeline] = useState(false);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  const history = application.history?.length
    ? application.history
    : [
        { status: "Applied", at: application.on },
        ...(application.status !== "Applied"
          ? [{ status: application.status, at: "Updated" }]
          : []),
      ];

  const saveNote = (e) => {
    e.preventDefault();
    onUpdateNote?.(job.id, noteDraft.trim());
    setEditingNote(false);
  };

  return (
    <article className="c-appcard">
      <div className="c-appcard-top">
        <div className="c-appcard-title">
          <span className="c-job-logo" style={{ background: job.color }}>{job.company[0]}</span>
          <div>
            <h3>{job.title}</h3>
            <p className="muted">{job.company} · {job.location} · Applied on {application.on}</p>
          </div>
        </div>
        <span className={`c-status c-status-${application.status}`}>{rejected ? "Not selected" : application.status}</span>
      </div>
      <ol className="c-flow" aria-label="Application progress">
        {STATUS_FLOW.map((step, i) => (
          <li key={step} className={!rejected && i <= reached ? "done" : ""}>{step}</li>
        ))}
      </ol>

      {editingNote ? (
        <form className="c-note-form" onSubmit={saveNote}>
          <textarea
            rows={2}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Add interview prep notes, recruiter contact, or follow-up dates..."
            aria-label="Application note"
          />
          <div className="c-note-btns">
            <Button type="submit">Save note</Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setNoteDraft(application.note || "");
                setEditingNote(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        application.note && (
          <p className="c-app-note">
            <strong>Note:</strong> {application.note}
          </p>
        )
      )}

      {showTimeline && (
        <ul className="c-timeline" aria-label="Status history">
          {history.map((item, idx) => (
            <li key={`${item.status}-${idx}`}>
              <span className="c-timeline-dot" />
              <span>
                <strong>{item.status === "Rejected" ? "Not selected" : item.status}</strong>
                <span className="muted"> · {item.at}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="c-appcard-actions">
        <Button variant="ghost" onClick={() => onOpen(job)}>View job</Button>
        {!editingNote && (
          <Button variant="ghost" onClick={() => setEditingNote(true)}>
            {application.note ? "Edit note" : "Add note"}
          </Button>
        )}
        <Button variant="ghost" onClick={() => setShowTimeline(!showTimeline)}>
          {showTimeline ? "Hide timeline" : "Timeline"}
        </Button>
        {!rejected && application.status !== "Offer" && (
          confirmWithdraw ? (
            <span className="c-withdraw-confirm">
              <Button variant="secondary" onClick={() => onWithdraw(job)}>Confirm withdraw</Button>
              <Button variant="ghost" onClick={() => setConfirmWithdraw(false)}>Keep</Button>
            </span>
          ) : (
            <Button variant="ghost" onClick={() => setConfirmWithdraw(true)}>Withdraw</Button>
          )
        )}
      </div>
    </article>
  );
};

export default ApplicationCard;
