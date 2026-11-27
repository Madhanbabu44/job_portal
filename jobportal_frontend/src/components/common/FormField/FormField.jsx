import { useState } from "react";
import "./FormField.css";

export default function FormField({ id, label, type = "text", value, onChange, error, placeholder, autoComplete, multiline = false, rows = 4 }) {
    const [visible, setVisible] = useState(false);
    const isPassword = type === "password";
    const Control = multiline ? "textarea" : "input";

    return (
        <div className={`field ${error ? "has-error" : ""}`}>
            <label htmlFor={id}>{label}</label>
            <div className="field-box">
                <Control
                    id={id}
                    className={isPassword ? "pw" : ""}
                    type={multiline ? undefined : isPassword && visible ? "text" : type}
                    rows={multiline ? rows : undefined}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-err` : undefined}
                />
                {isPassword && (
                    <button type="button" className="field-toggle" onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"}>
                        {visible ? "Hide" : "Show"}
                    </button>
                )}
            </div>
            {error && <p className="field-error" id={`${id}-err`}>{error}</p>}
        </div>
    );
}