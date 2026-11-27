import Section from "../../../components/common/Section/Section";
import SectionHeading from "../../../components/common/SectionHeading/SectionHeading";
import CategoryCard from "../CategoryCard/CategoryCard";
import { CATEGORIES } from "../../../api";
import "./Categories.css";

const Categories = ({ selectedCategory, onSelectCategory }) => {
    return (
        <Section id="categories">

            <div
                data-aos="zoom-in"
                data-aos-duration="1000"
            >
                <SectionHeading
                    title="Browse by what you can build"
                    subtitle="Click any track to filter fresh openings below."
                />
            </div>

            <div className="grid categories-grid">
                {CATEGORIES.map((c, index) => (
                    <div
                        key={c.name}
                        data-aos={
                            index % 3 === 0
                                ? "flip-left"
                                : index % 3 === 1
                                    ? "zoom-in-up"
                                    : "flip-right"
                        }
                        data-aos-delay={index * 120}
                        data-aos-duration="1000"
                        data-aos-easing="ease-out-cubic"
                    >
                        <CategoryCard
                            {...c}
                            active={selectedCategory === c.name}
                            onClick={() => onSelectCategory?.(c.name)}
                        />
                    </div>
                ))}
            </div>

        </Section>
    );
};

export default Categories;