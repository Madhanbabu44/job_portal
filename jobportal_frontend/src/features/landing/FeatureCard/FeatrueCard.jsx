import "./FeatureCard.css";

const FeatureCard = ({ icon, title, text }) => {
    return (
        <article className="feature-card">
            <div className="feature-top">
                <h3>{title}</h3>
                <span className="feature-icon" aria-hidden="true">{icon}</span>
            </div>
            <p>{text}</p>
        </article>
    );
};

export default FeatureCard;
