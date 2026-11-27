import "./OfferLetter.css";

export default function OfferLetter() {
    return (
        <aside className="offer" aria-label="Sample offer letter">
            <p className="muted">Offer letter</p>
            <h3>Congratulations, Candidate!</h3>
            <p>You are selected as <strong>Software Engineer</strong>.</p>
            <div className="offer-row"><span>Match score</span><strong>92%</strong></div>
            <div className="offer-bar"><i style={{ width: "92%" }} /></div>
            <div className="offer-row"><span>Status</span><strong>Offer received</strong></div>
        </aside>
    );
}