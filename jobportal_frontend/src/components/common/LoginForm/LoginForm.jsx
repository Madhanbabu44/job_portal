import { useState } from "react";
import Button from "../Button/Button";
import FormField from "../FormField/FormField";
import { authApi } from "../../../api";
import "./LoginForm.css";

export default function LoginForm({ onSwitch, onSuccess }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);
        try {
            const result = await authApi.login(email, password);
            onSuccess(result.user);
        } catch (requestError) {
            setError(requestError.message || "Unable to log in. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form className="auth-form" onSubmit={submit} noValidate>
            <h3 className="auth-title">Log in</h3>
            <FormField id="login-user" label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
            <FormField id="login-password" label="Password" type="password" value={password} onChange={setPassword} placeholder="Your password" autoComplete="current-password" />
            {error && <p className="field-error" role="alert">{error}</p>}
            <div className="auth-row">
                <label className="check"><input type="checkbox" /> Remember me</label>
                <a href="#">Forgot password?</a>
            </div>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Logging in…" : "Log in"}</Button>
            <p className="auth-switch">New to FreshHire? <button type="button" className="link-btn" onClick={onSwitch}>Create an account</button></p>
        </form>
    );
}