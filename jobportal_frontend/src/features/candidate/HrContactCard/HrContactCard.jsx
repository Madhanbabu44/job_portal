import "./HrContactCard.css";
export default function HrContactCard({ hr }) {
    return (
        <section className="c-card c-hr">
            <h3>HR contact</h3>
            <p><strong>{hr.name}</strong><br /><span className="muted">Talent Acquisition</span></p>
            <p><a href={`mailto:${hr.email}`}> {hr.email}</a></p>
            <p><a href={`tel:${hr.phone.replace(/\s/g, "")}`}>{hr.phone}</a></p>
            <p className="muted">Sample contact for demo.</p>
        </section>
    );
}