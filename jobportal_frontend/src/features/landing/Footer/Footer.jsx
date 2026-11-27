import { FOOTER_COLUMNS } from "../../../api";
import "./Footer.css";

const Footer = () => {
    return (
        <footer className="footer">

            <div className="container footer-grid">

                {/* Logo section */}
                <div
                    data-aos="fade-right"
                    data-aos-duration="1000"
                >
                    <a className="logo" href="#top">
                        Fresh<span>Hire</span>
                    </a>

                    <p className="muted">
                        The job portal built only for freshers.
                    </p>
                </div>

                {/* Footer columns */}
                {FOOTER_COLUMNS.map((col, index) => (
                    <div
                        key={col.title}
                        data-aos={
                            index === 0
                                ? "fade-up"
                                : index === 1
                                    ? "zoom-in-up"
                                    : "fade-left"
                        }
                        data-aos-delay={index * 180}
                        data-aos-duration="1000"
                        data-aos-easing="ease-out-cubic"
                    >
                        <h4>{col.title}</h4>

                        <ul>
                            {col.links.map((l, i) => (
                                <li
                                    key={l}
                                    data-aos="fade-up"
                                    data-aos-delay={index * 180 + i * 100}
                                >
                                    <a href="#">{l}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}

            </div>

            <p
                className="container copyright muted"
                data-aos="fade-up"
                data-aos-delay="400"
            >
                2026 FreshHire. All rights reserved.
            </p>

        </footer>
    );
};

export default Footer;