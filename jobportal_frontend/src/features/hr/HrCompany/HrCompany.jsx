import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import Button from "../../../components/common/Button/Button";
import FormField from "../../../components/common/FormField/FormField";
import "../HrPages.css";

export default function HrCompany() {
  const context = useOutletContext();
  if (context.portalLoading) return <p role="status">Loading company profile…</p>;
  return <CompanyProfileForm {...context} />;
}

function CompanyProfileForm({ company, followers, saveCompany }) {
  const [form, setForm] = useState(() => ({
    id: company?.id,
    name: company?.name || "",
    industry: company?.industry || "SaaS / Technology",
    size: company?.size || "500–1000 employees",
    hq: company?.hq || "Chennai",
    website: company?.website || "",
    about: company?.about || "",
    perks: (company?.perks || []).join(", "),
    hrName: company?.hr?.name || "",
    hrRole: company?.hr?.role || "Campus & Fresher Hiring Lead",
    hrEmail: company?.hr?.email || "",
    hrPhone: company?.hr?.phone || "",
    color: company?.color || "#1d3fe0",
  }));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const setField = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveCompany({
      ...company,
      id: form.id,
      name: form.name.trim(),
      industry: form.industry.trim(),
      size: form.size.trim(),
      hq: form.hq.trim(),
      website: form.website.trim(),
      about: form.about.trim(),
      perks: form.perks
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean),
      hr: {
        ...(company?.hr || {}),
        name: form.hrName.trim(),
        role: form.hrRole.trim(),
        email: form.hrEmail.trim(),
        phone: form.hrPhone.trim(),
      },
      color: form.color,
      });
    } catch (saveError) {
      setError(saveError.message || "Unable to update the company profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="hr-page">
      <div className="hr-page-head">
        <div>
          <h1>Manage company profile</h1>
          <p className="muted">
            Keep your company details, perks, and HR contact up to date for candidates.
          </p>
        </div>
      </div>

      <form className="hr-card hr-form hr-company-form" onSubmit={handleSubmit}>
        <div className="hr-form-row">
          <FormField id="hr-comp-name" label="Company name" value={form.name} onChange={setField("name")} />
          <FormField id="hr-comp-ind" label="Industry" value={form.industry} onChange={setField("industry")} />
        </div>

        <div className="hr-form-row">
          <FormField id="hr-comp-hq" label="Headquarters" value={form.hq} onChange={setField("hq")} />
          <FormField id="hr-comp-size" label="Company size" value={form.size} onChange={setField("size")} />
        </div>

        <FormField id="hr-comp-web" label="Website" value={form.website} onChange={setField("website")} placeholder="https://company.com" />

        <div className="hr-select-group">
          <label htmlFor="hr-comp-about">About the company</label>
          <textarea
            id="hr-comp-about"
            rows={4}
            value={form.about}
            onChange={(e) => setForm((f) => ({ ...f, about: e.target.value }))}
          />
        </div>

        <FormField
          id="hr-comp-perks"
          label="Fresher perks (comma-separated)"
          value={form.perks}
          onChange={setField("perks")}
          placeholder="Mentorship, Free lunch, Health insurance"
        />

        <h3 className="hr-subhead">HR Contact</h3>
        <div className="hr-form-row">
          <FormField id="hr-contact-name" label="Contact name" value={form.hrName} onChange={setField("hrName")} />
          <FormField id="hr-contact-role" label="Role" value={form.hrRole} onChange={setField("hrRole")} />
        </div>
        <FormField id="hr-contact-email" label="Contact email" type="email" value={form.hrEmail} onChange={setField("hrEmail")} />

        {error && <p role="alert" className="field-error">{error}</p>}
        <div>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save company profile"}</Button>
        </div>
      </form>

      <section className="hr-card">
        <h3>Company followers ({followers.length})</h3>
        {followers.length === 0 ? (
          <p className="muted">Candidates who follow your company will appear here.</p>
        ) : (
          <div className="hr-list">
            {followers.map(({ id, candidate, followedAt }) => (
              <article className="hr-job-item" key={id}>
                <strong>{candidate.name}</strong>
                <p className="muted">{candidate.email} · Followed {new Date(followedAt).toLocaleDateString()}</p>
                {candidate.headline && <p>{candidate.headline}</p>}
                {candidate.skills.length > 0 && <p className="muted">Skills: {candidate.skills.join(", ")}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
