import Button from "../../../components/common/Button/Button";
import "./CTA.css";

const CTA = ({ onSignup }) => {
    return (
        <section className="cta">
            <div className="container">
                <div className="cta-box" data-aos="fade-up">
                    <div className="cta-copy">
                        <span className="cta-kicker">Start in 5 minutes</span>
                        <h2>Ready for your first step?</h2>
                        <p>
                            Create your profile, add your best projects, and see your match score across fresher roles.
                        </p>
                    </div>
                    <div className="cta-button">
                        <Button variant="light" onClick={onSignup}>
                            Create free profile
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CTA;
