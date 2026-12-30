import { Link, useNavigate } from "react-router-dom";
import LoginForm from "../../components/common/LoginForm/LoginForm";
import SignupForm from "../../components/common/SignupForm/SignupForm";
import ThemeToggle from "../../components/common/ThemeToggle/ThemeToggle";
import { ROUTES } from "../../routes/routePaths";
import "./AuthPage.css";

const HIGHLIGHTS = [
  { label: "0–1 yr roles", detail: "Every listing is verified for freshers and trainees." },
  { label: "Direct HR review", detail: "No automated black holes—companies review your projects." },
  { label: "Instant match score", detail: "See how your skills align before you even apply." },
];

export default function AuthPage({ mode = "login", onSuccess }) {
  const navigate = useNavigate();
  const isLogin = mode === "login";

  return (
    <div className="auth-page">
      <aside className="auth-page-aside">
        <div className="auth-aside-top">
          <Link className="logo auth-aside-logo" to={ROUTES.HOME}>
            Fresh<span>Hire</span>
          </Link>
          <span className="auth-aside-tag">Fresher Career Platform</span>
        </div>

        <div className="auth-aside-body">
          <h1>
            {isLogin
              ? "Pick up right where you left off."
              : "Your first offer starts with your skills."}
          </h1>
          <p className="auth-aside-lead">
            Join thousands of graduates and recruiters connecting over real projects,
            transparent salaries, and entry-level roles.
          </p>

          <ul className="auth-highlights">
            {HIGHLIGHTS.map((item) => (
              <li key={item.label}>
                <strong>{item.label}</strong>
                <span>{item.detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <blockquote className="auth-aside-quote">
          “Applied to four trainee roles on Sunday and had two HR calls by Tuesday.”
          <footer>— Ananya R., Junior Frontend Engineer</footer>
        </blockquote>
      </aside>

      <main className="auth-page-main">
        <div className="auth-page-topbar">
          <Link className="auth-back-link" to={ROUTES.HOME}>
            ← Back to FreshHire
          </Link>
          <ThemeToggle />
        </div>

        <div className="auth-page-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`auth-tab${isLogin ? " active" : ""}`}
              onClick={() => navigate(ROUTES.LOGIN)}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={`auth-tab${!isLogin ? " active" : ""}`}
              onClick={() => navigate(ROUTES.SIGNUP)}
            >
              Sign up
            </button>
          </div>

          {isLogin ? (
            <LoginForm
              onSwitch={() => navigate(ROUTES.SIGNUP)}
              onSuccess={onSuccess}
            />
          ) : (
            <SignupForm
              onSwitch={() => navigate(ROUTES.LOGIN)}
              onSuccess={onSuccess}
            />
          )}
        </div>
      </main>
    </div>
  );
}
