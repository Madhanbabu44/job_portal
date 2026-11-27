import { useState } from "react";
import Avatar from "../../../components/common/Avatar/Avatar";
import "./PhotoUpload.css";

const MAX_MB = 2;

export default function PhotoUpload({ photo, name, onChange }) {
    const [error, setError] = useState("");

    const pick = (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError("Please choose a JPG, PNG or WebP image.");
        if (file.size > MAX_MB * 1024 * 1024) return setError(`Image must be under ${MAX_MB} MB.`);
        const reader = new FileReader();
        reader.onload = () => { setError(""); onChange(reader.result); };
        reader.readAsDataURL(file);
    };

    return (
        <section className="c-card c-photo">
            <h3>Profile photo</h3>
            <Avatar name={name || "?"} photo={photo} size={96} />
            <div className="c-photo-actions">
                <label className="btn btn-secondary c-upload">
                    {photo ? "Change photo" : "Upload photo"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} />
                </label>
                {photo && <button type="button" className="link-btn" onClick={() => onChange("")}>Remove</button>}
            </div>
            {error && <p className="field-error" role="alert">{error}</p>}
            <p className="muted">JPG, PNG or WebP, up to 2 MB. Square photos look best.</p>
        </section>
    );
}