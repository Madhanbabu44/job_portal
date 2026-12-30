import "./TestimonialCard.css";

export default function TestimonialCard({ name, role, text }) {
    return (
        <figure className="quote-card">
            <figcaption className="quote-author">
                <span className="quote-avatar" aria-hidden="true">
                    {name?.[0] || "F"}
                </span>
                <div>
                    <strong>{name}</strong>
                    <span className="muted">{role}</span>
                </div>
            </figcaption>

            <blockquote>{text}</blockquote>
        </figure>
    );
}
