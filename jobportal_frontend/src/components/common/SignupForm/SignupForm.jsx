import { useState } from "react";
import { PartyPopper } from "lucide-react";
import Button from "../Button/Button";
import FormField from "../FormField/FormField";
import { authApi } from "../../../api";
import { isEmail } from "../../../utils/validators";
import "./SignupForm.css";

const ROLES = [
  { id: "seeker", label: "I am a fresher" },
  { id: "recruiter", label: "I am hiring" },
];

export default function SignupForm({ onSwitch, onSuccess }) {
  const [role, setRole] = useState("seeker");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [headquarters, setHeadquarters] = useState("");
  const [companySize, setCompanySize] = useState("1-10");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [createdAccount, setCreatedAccount] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRecruiter = role === "recruiter";

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (name.trim().length < 2) next.name = "Enter your full name";
    if (!isEmail(email)) next.email = "Enter a valid email address";
    if (password.length < 10 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      next.password = "Use at least 10 characters with uppercase, lowercase, and a number";
    }
    if (password !== confirmPassword) next.confirmPassword = "Passwords do not match";
    if (isRecruiter && companyName.trim().length < 2) next.companyName = "Enter your company name";
    if (isRecruiter && industry.trim().length < 2) next.industry = "Enter your company industry";
    if (isRecruiter && headquarters.trim().length < 2) next.headquarters = "Enter your company headquarters";
    if (!agree) next.agree = "Please accept the terms to continue";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setIsSubmitting(true);
    try {
      const result = await authApi.signup({
        role,
        fullName: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        companyName: companyName.trim(),
        industry: industry.trim(),
        headquarters: headquarters.trim(),
        companySize,
      });
      setCreatedAccount(result);
    } catch (requestError) {
      setErrors({ api: requestError.message || "Unable to create your account. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdAccount) {
    return (
      <div className="auth-success">
        <span className="auth-success-icon" aria-hidden="true"><PartyPopper size={28} /></span>
        <h3>Welcome to FreshHire, {name.trim().split(" ")[0]}!</h3>
        <p className="muted">Your account has been created and saved.</p>
        {createdAccount.companyJoinCode && (
          <p className="muted">
            Save this company invitation code to add HR teammates:{" "}
            <code style={{ wordBreak: "break-all" }}>{createdAccount.companyJoinCode}</code>
          </p>
        )}
        <Button onClick={() => onSuccess(createdAccount.user)}>
          {isRecruiter ? "Go to HR portal" : "Go to candidate dashboard"}
        </Button>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <h3 className="auth-title">Create your account</h3>
      <div className="role-toggle">
        {ROLES.map((item) => (
          <button key={item.id} type="button" className="role-btn" aria-pressed={role === item.id} onClick={() => setRole(item.id)}>{item.label}</button>
        ))}
      </div>
      <FormField id="signup-name" label={isRecruiter ? "Your full name" : "Full name"} value={name} onChange={setName} error={errors.name} autoComplete="name" />
      {isRecruiter && (
        <>
          <FormField id="signup-company" label="Company name" value={companyName} onChange={setCompanyName} error={errors.companyName} autoComplete="organization" />
          <FormField id="signup-industry" label="Industry" value={industry} onChange={setIndustry} error={errors.industry} placeholder="e.g. Software" />
          <FormField id="signup-headquarters" label="Headquarters" value={headquarters} onChange={setHeadquarters} error={errors.headquarters} placeholder="e.g. Chennai, India" />
          <FormField id="signup-company-size" label="Company size" value={companySize} onChange={setCompanySize} />
        </>
      )}
      <FormField id="signup-email" label="Email" type="email" value={email} onChange={setEmail} error={errors.email} placeholder="you@example.com" autoComplete="email" />
      <FormField id="signup-password" label="Password" type="password" value={password} onChange={setPassword} error={errors.password} placeholder="At least 10 characters, including a number" autoComplete="new-password" />
      <FormField id="signup-confirm-password" label="Confirm password" type="password" value={confirmPassword} onChange={setConfirmPassword} error={errors.confirmPassword} autoComplete="new-password" />
      {errors.api && <p className="field-error" role="alert">{errors.api}</p>}
      <div>
        <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> I agree to the Terms and Privacy Policy</label>
        {errors.agree && <p className="field-error">{errors.agree}</p>}
      </div>
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating account…" : "Sign up free"}</Button>
      <p className="auth-switch">Already have an account? <button type="button" className="link-btn" onClick={onSwitch}>Log in</button></p>
    </form>
  );
}