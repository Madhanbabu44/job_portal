import "./CategoryCard.css";

const CategoryCard = ({ icon, name, count, active, onClick }) => {
    return (
        <a
            className={`category-card${active ? " is-active" : ""}`}
            href="#jobs"
            onClick={(e) => {
                if (onClick) {
                    e.preventDefault();
                    onClick();
                }
            }}
        >

            <span className="category-icon" aria-hidden="true">
                {icon}
            </span>

            <strong>{name}</strong>

            <span className="muted">{count} jobs</span>

            <span className="category-arrow"></span>

        </a>
    );
};

export default CategoryCard;