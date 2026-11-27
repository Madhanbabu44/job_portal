import Section from "../../../components/common/Section/Section";
import SectionHeading from "../../../components/common/SectionHeading/SectionHeading";
import FeatureCard from "../FeatureCard/FeatrueCard";
import { FEATURES } from "../../../api";
import "./Feature.css";

const Features = () => {
    return (
        <Section id="features">

            <div data-aos="fade-down" data-aos-duration="1000">
                <SectionHeading
                    title="Everything a fresher needs, nothing a fresher does not"
                    subtitle="Built around projects, skills and learning instead of years of experience."
                />
            </div>

            <div className="grid features-grid">
                {FEATURES.map((f, index) => (
                    <div
                        key={f.title}
                        data-aos={
                            index % 3 === 0
                                ? "fade-right"
                                : index % 3 === 1
                                    ? "zoom-in"
                                    : "fade-left"
                        }
                        data-aos-delay={index * 120}
                        data-aos-duration="900"
                        data-aos-easing="ease-out-cubic"
                    >
                        <FeatureCard {...f} />
                    </div>
                ))}
            </div>

        </Section>
    );
};

export default Features;