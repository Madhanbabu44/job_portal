import { useState, useEffect } from "react";
import Button from "../../../components/common/Button/Button";
import ThemeToggle from "../../../components/common/ThemeToggle/ThemeToggle";
import { NAV_LINKS } from "../../../api";
import { Menu, X } from "lucide-react";
import "./Navbar.css";
import AOS from "aos";
import "aos/dist/aos.css";

export default function Navbar({ onLogin, onSignup }) {
    const [open, setOpen] = useState(false);

    const go = (fn) => () => {
        setOpen(false);
        fn();
    };

    useEffect(() => {
        AOS.init({
            duration: 800,
            once: true,
            easing: "ease-out-cubic",
        });
    }, []);

    return (
        <header className="navbar">
            <div className="container nav-inner">

                <a data-aos="fade-down-right" className="logo" href="#top">
                    Fresh<span>Hire</span>
                </a>

                <nav
                    className={`nav-links ${open ? "open" : ""}`}
                    aria-label="Main"
                >
                    {NAV_LINKS.map((l, index) => (
                        <a
                            key={l.href}
                            href={l.href}
                            onClick={() => setOpen(false)}
                            data-aos="fade-down"
                            data-aos-delay={index * 150}
                        >
                            {l.label}
                        </a>
                    ))}

                    <div data-aos="fade-up" data-aos-delay={NAV_LINKS.length * 150}>
                        <Button variant="ghost" onClick={go(onLogin)}>
                            Log in
                        </Button>
                    </div>

                    <div data-aos="fade-up" data-aos-delay={(NAV_LINKS.length + 1) * 150}>
                        <Button onClick={go(onSignup)}>
                            Sign up free
                        </Button>
                    </div>

                    <ThemeToggle />
                </nav>

                <button
                    className="menu-btn"
                    aria-label="Toggle menu"
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                >
                    {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
                </button>

            </div>
        </header>
    );
}