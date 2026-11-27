import Section from "../../../components/common/Section/Section";
import SectionHeading from "../../../components/common/SectionHeading/SectionHeading";
import { STEPS } from "../../../api";
import "./HowItWorks.css";

export default function HowItWorks() {
    return (
        <Section id="how" className="alt">

            <div data-aos="zoom-in" data-aos-duration="1000">
                <SectionHeading title="From signup to offer in four steps" />
            </div>

            <ol className="steps">
                {STEPS.map((s, i) => (
                    <li
                        key={s.title}
                        data-aos={i % 2 === 0 ? "fade-right" : "fade-left"}
                        data-aos-delay={i * 200}
                        data-aos-duration="1000"
                        data-aos-easing="ease-out-cubic"
                    >
                        <span
                            className="step-no"
                            data-aos="zoom-in"
                            data-aos-delay={i * 200 + 200}
                            data-aos-duration="600"
                        >
                            {i + 1}
                        </span>

                        <h3>{s.title}</h3>
                        <p>{s.text}</p>
                    </li>
                ))}
            </ol>

        </Section>
    );
}