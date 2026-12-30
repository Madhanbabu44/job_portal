import Section from "../../../components/common/Section/Section";
import SectionHeading from "../../../components/common/SectionHeading/SectionHeading";
import { STEPS } from "../../../api";
import "./HowItWorks.css";

export default function HowItWorks() {
    return (
        <Section id="how" className="alt">
            <div data-aos="fade-up">
                <SectionHeading
                    title="From signup to offer in four steps"
                    subtitle="A transparent pipeline built for first-time applicants."
                />
            </div>

            <ol className="steps">
                {STEPS.map((s, i) => (
                    <li
                        key={s.title}
                        data-aos="fade-up"
                        data-aos-delay={i * 100}
                    >
                        <div className="step-head">
                            <span className="step-no">
                                0{i + 1}
                            </span>
                            <span className="step-line" aria-hidden="true" />
                        </div>

                        <h3>{s.title}</h3>
                        <p>{s.text}</p>
                    </li>
                ))}
            </ol>
        </Section>
    );
}
