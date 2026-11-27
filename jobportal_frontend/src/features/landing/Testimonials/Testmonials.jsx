import Section from "../../../components/common/Section/Section";
import SectionHeading from "../../../components/common/SectionHeading/SectionHeading";
import TestimonialCard from "../TestimonialCard/TestimonialCard";
import { TESTIMONIALS } from "../../../api";
import "./Testmonials.css";

export default function Testimonials() {
    return (
        <Section id="stories">

            <div
                data-aos="zoom-in"
                data-aos-duration="1000"
            >
                <SectionHeading title="Freshers who got their first offer" />
            </div>

            <div className="grid testimonials-grid">
                {TESTIMONIALS.map((t, index) => (
                    <div
                        key={t.name}
                        data-aos={
                            index === 0
                                ? "flip-left"
                                : index === 1
                                ? "zoom-in-up"
                                : "flip-right"
                        }
                        data-aos-delay={index * 200}
                        data-aos-duration="1100"
                        data-aos-easing="ease-out-cubic"
                    >
                        <TestimonialCard {...t} />
                    </div>
                ))}
            </div>

        </Section>
    );
}