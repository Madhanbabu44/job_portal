import { useState } from "react";
import { FileText } from "lucide-react";
import useCandidate from "../../../hooks/useCandidate";
import Button from "../../../components/common/Button/Button";
import FormField from "../../../components/common/FormField/FormField";
import PhotoUpload from "../PhotoUpload/PhotoUpload";
import ProfileCompleteness from "../ProfileCompleteness/ProfileCompleteness";
import SkillInput from "../SkillInput/SkillInput";
import ProjectsEditor from "../ProjectsEditor/ProjectsEditor";
import "./ProfilePage.css";

export default function ProfilePage() {
  const context = useCandidate();
  if (context.portalLoading) {
    return (
      <>
        <div className="c-page-head">
          <h1>My profile</h1>
          <p className="muted">Recruiters see this when you apply. Keep it updated.</p>
        </div>
        <p role="status">Loading profile…</p>
      </>
    );
  }
  return <ProfileEditor {...context} />;
}

function ProfileEditor({ profile, saveProfile: onSave, uploadResume, removeResume }) {
  const [draft, setDraft] = useState(profile);
  const [profileError, setProfileError] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [saving, setSaving] = useState(false);
  const [resumeSaving, setResumeSaving] = useState(false);

  const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);

  const submitProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setSaving(true);
    try {
      await onSave(draft);
    } catch (error) {
      setProfileError(error.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const selectResume = async (file) => {
    if (!file) return;
    setResumeError("");
    setResumeSaving(true);
    try {
      await uploadResume(file);
      set("resume")(file.name);
    } catch (error) {
      setResumeError(error.message || "Unable to upload the resume.");
    } finally {
      setResumeSaving(false);
    }
  };

  const clearResume = async () => {
    setResumeError("");
    setResumeSaving(true);
    try {
      await removeResume();
      set("resume")("");
    } catch (error) {
      setResumeError(error.message || "Unable to remove the resume.");
    } finally {
      setResumeSaving(false);
    }
  };

  return (
    <>
      <div className="c-page-head">
        <h1>My profile</h1>
        <p className="muted">Recruiters see this when you apply. Keep it updated.</p>
      </div>
      <form className="c-profile" onSubmit={submitProfile}>
        <aside className="c-profile-side">
          <PhotoUpload photo={draft.photo} name={draft.name} onChange={set("photo")} />
          <ProfileCompleteness profile={draft} />
          <section className="c-card">
            <h3>Resume</h3>
            {draft.resume
              ? <p className="c-resume-name"><FileText size={16} aria-hidden="true" /> {draft.resume} <button type="button" className="link-btn" disabled={resumeSaving} onClick={clearResume}>Remove</button></p>
              : <p className="muted">PDF or DOCX, up to 5 MB.</p>}
            <label className="btn btn-secondary c-upload">
              {resumeSaving ? "Uploading…" : draft.resume ? "Replace resume" : "Upload resume"}
              <input type="file" accept=".pdf,.doc,.docx" hidden disabled={resumeSaving} onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; selectResume(f); }} />
            </label>
            {resumeError && <p className="field-error" role="alert">{resumeError}</p>}
          </section>
        </aside>

        <div className="c-profile-main">
          <section className="c-card">
            <h3>Personal details</h3>
            <div className="c-form-grid">
              <FormField id="p-name" label="Full name" value={draft.name} onChange={set("name")} />
              <FormField id="p-headline" label="Headline" value={draft.headline} onChange={set("headline")} placeholder="e.g. Full Stack Developer (Fresher)" />
              <FormField id="p-email" label="Email" type="email" value={draft.email} onChange={set("email")} />
              <FormField id="p-phone" label="Phone" value={draft.phone} onChange={set("phone")} placeholder="+91" />
              <FormField id="p-location" label="Current location" value={draft.location} onChange={set("location")} />
            </div>
            <FormField id="p-about" label="About you" multiline rows={4} value={draft.about} onChange={set("about")} placeholder="Two or three lines about your skills and goals" />
          </section>

          <section className="c-card">
            <h3>Education</h3>
            <div className="c-form-grid">
              <FormField id="p-degree" label="Degree" value={draft.degree} onChange={set("degree")} />
              <FormField id="p-college" label="College or university" value={draft.college} onChange={set("college")} />
              <FormField id="p-year" label="Passing year" value={draft.year} onChange={set("year")} />
              <FormField id="p-cgpa" label="CGPA or percentage" value={draft.cgpa} onChange={set("cgpa")} />
            </div>
          </section>

          <section className="c-card"><h3>Skills</h3><SkillInput skills={draft.skills} onChange={set("skills")} /></section>
          <section className="c-card"><h3>Projects</h3><ProjectsEditor projects={draft.projects} onChange={set("projects")} /></section>

          <section className="c-card">
            <h3>Links</h3>
            <div className="c-form-grid">
              <FormField id="p-github" label="GitHub" value={draft.github} onChange={set("github")} placeholder="https://github.com/username" />
              <FormField id="p-linkedin" label="LinkedIn" value={draft.linkedin} onChange={set("linkedin")} placeholder="https://linkedin.com/in/username" />
              <FormField id="p-portfolio" label="Portfolio" value={draft.portfolio} onChange={set("portfolio")} placeholder="https://" />
            </div>
          </section>

          <div className="c-savebar">
            <span className="muted">{dirty ? "You have unsaved changes" : "All changes saved"}</span>
            {profileError && <span role="alert" className="field-error">{profileError}</span>}
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</Button>
          </div>
        </div>
      </form>
    </>
  );
}