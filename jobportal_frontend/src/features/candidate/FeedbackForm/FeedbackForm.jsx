import { useState } from "react";
import Button from "../../../components/common/Button/Button";
import FormField from "../../../components/common/FormField/FormField";
import "./FeedbackForm.css";

const OUTCOMES = ["Selected", "Not selected", "Waiting"];
const LEVELS = ["Easy", "Medium", "Hard"];

function SelectField({ id, label, value, onChange, options }) {
    return (
        <div className="field">
            <label htmlFor={id}>{label}</label>
            <div className="field-box">
                <select id={id} className="c-select" value={value} onChange={(e) => onChange(e.target.value)}>
                {options.map((option) =>
                    typeof option === "string"
                        ? <option key={option}>{option}</option>
                        : <option key={option.value} value={option.value}>{option.label}</option>,
                )}
                </select>
            </div>
        </div>
    );
}

export default function FeedbackForm({ companies, onSubmit, onCancel }) {
    const [companyId, setCompanyId] = useState("");
    const selectedCompanyId = companyId || companies[0]?.id || "";
    const [role, setRole] = useState("");
    const [outcome, setOutcome] = useState("Selected");
    const [difficulty, setDifficulty] = useState("Medium");
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        const next = {};
        if (!selectedCompanyId) next.company = "No HR-created companies are available yet";
        if (role.trim().length < 3) next.role = "Enter the role you interviewed for";
        if (title.trim().length < 5) next.title = "Give your post a short title";
        if (body.trim().length < 40) next.body = "Share a few details (at least 40 characters)";
        setErrors(next);
        if (Object.keys(next).length === 0) {
            setSubmitting(true);
            setSubmitError("");
            try {
                await onSubmit({
                    companyId: selectedCompanyId,
                    role: role.trim(),
                    outcome,
                    difficulty,
                    title: title.trim(),
                    body: body.trim(),
                });
            } catch (error) {
                setSubmitError(error.message || "Unable to submit your feedback.");
            } finally {
                setSubmitting(false);
            }
        }
    };

    return (
        <form className="c-card c-feedback-form" onSubmit={submit} noValidate>
            <h3>Share your interview experience</h3>
            <div className="c-form-grid">
                <SelectField id="fb-company" label="Company" value={selectedCompanyId} onChange={setCompanyId} options={companies.map((company) => ({ value: company.id, label: company.name }))} />
                <FormField id="fb-role" label="Role" value={role} onChange={setRole} error={errors.role} placeholder="e.g. Junior Frontend Developer" />
                <SelectField id="fb-outcome" label="Result" value={outcome} onChange={setOutcome} options={OUTCOMES} />
                <SelectField id="fb-level" label="Difficulty" value={difficulty} onChange={setDifficulty} options={LEVELS} />
            </div>
            <FormField id="fb-title" label="Title" value={title} onChange={setTitle} error={errors.title} placeholder="e.g. My 3 round interview at Zoho" />
            <FormField id="fb-body" label="Your experience" multiline rows={6} value={body} onChange={setBody} error={errors.body} placeholder="Rounds, questions asked, tips for others. Use a new line for each point." />
            {errors.company && <p className="field-error" role="alert">{errors.company}</p>}
            {submitError && <p className="field-error" role="alert">{submitError}</p>}
            <div className="c-feedback-actions">
                <Button variant="ghost" onClick={onCancel} disabled={submitting}>Cancel</Button>
                <Button type="submit" disabled={submitting || companies.length === 0}>{submitting ? "Submitting…" : "Post feedback"}</Button>
            </div>
        </form>
    );
}