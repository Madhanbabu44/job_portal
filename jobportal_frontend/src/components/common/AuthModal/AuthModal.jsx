import Modal from "../Modal/Modal";
import LoginForm from "../LoginForm/LoginForm";
import SignupForm from "../SignupForm/SignupForm";
import "./AuthModal.css";

const PERKS = [
    "Fresher-only jobs, no experience filters",
    "AI resume match score",
    "Track every application in one place",
];

export default function AuthModal({ mode, onClose, onSwitch, onSuccess }) {
    const isLogin = mode === "login";

    return (
        <Modal onClose={onClose} label={isLogin ? "Log in" : "Sign up"}>
            <div className="auth">
                <aside className="auth-side">
                    <span className="logo">Fresh<span>Hire</span></span>
                    <h2>{isLogin ? "Welcome back" : "Start your career here"}</h2>
                    <ul>{PERKS.map((p) => <li key={p}>{p}</li>)}</ul>
                </aside>
                <div className="auth-main">
                    {isLogin
                        ? <LoginForm onSwitch={() => onSwitch("signup")} onSuccess={onSuccess} />
                        : <SignupForm onSwitch={() => onSwitch("login")} onSuccess={onSuccess} />}
                </div>
            </div>
        </Modal>
    );
}