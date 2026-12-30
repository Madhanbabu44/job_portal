import Section from "../../../components/common/Section/Section";
import SectionHeading from "../../../components/common/SectionHeading/SectionHeading";
import CategoryCard from "../CategoryCard/CategoryCard";
import { CATEGORIES } from "../../../api";
import "./Categories.css";

const Categories = ({ selectedCategory, onSelectCategory }) => {
    return (
        <Section id="categories">
            <div data-aos="fade-up">
                <SectionHeading
                    title="Browse by what you can build"
                    subtitle="Pick any engineering or design track to filter fresher openings above."
                />
            </div>

            <div className="grid categories-grid">
                {CATEGORIES.map((c, index) => (
                    <div
                        key={c.name}
                        data-aos="fade-up"
                        data-aos-delay={index * 60}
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
