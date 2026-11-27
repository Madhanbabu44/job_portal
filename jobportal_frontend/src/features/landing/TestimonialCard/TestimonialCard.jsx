import "./TestimonialCard.css";

export default function TestimonialCard({ name, role, text }) {
    return (
        <figure className="quote-card">

            <span className="quote-icon">“</span>

            <blockquote>{text}</blockquote>

            <figcaption>
                

                <div>
                    <strong>{name}</strong>
                    <span className="muted">{role}</span>
                </div>
            </figcaption>

        </figure>
    );
}