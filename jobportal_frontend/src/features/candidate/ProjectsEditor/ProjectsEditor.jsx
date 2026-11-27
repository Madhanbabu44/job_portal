import Button from "../../../components/common/Button/Button";
import FormField from "../../../components/common/FormField/FormField";
import "./ProjectsEditor.css";

export default function ProjectsEditor({ projects, onChange }) {
  const update = (id, key, value) => onChange(projects.map((p) => (p.id === id ? { ...p, [key]: value } : p)));
  const add = () => onChange([...projects, { id: Date.now(), title: "", link: "", description: "" }]);

  return (
    <div className="c-projects">
      {projects.map((p, i) => (
        <div key={p.id} className="c-project">
          <div className="c-project-head">
            <strong>Project {i + 1}</strong>
            <button type="button" className="link-btn" onClick={() => onChange(projects.filter((x) => x.id !== p.id))}>Remove</button>
          </div>
          <FormField id={`proj-title-${p.id}`} label="Title" value={p.title} onChange={(v) => update(p.id, "title", v)} />
          <FormField id={`proj-link-${p.id}`} label="GitHub or live link" value={p.link} onChange={(v) => update(p.id, "link", v)} placeholder="https://" />
          <FormField id={`proj-desc-${p.id}`} label="What did you build?" multiline rows={3} value={p.description} onChange={(v) => update(p.id, "description", v)} />
        </div>
      ))}
      <Button variant="secondary" onClick={add}>+ Add project</Button>
    </div>
  );
}