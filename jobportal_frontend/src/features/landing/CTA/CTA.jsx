import Button from "../../../components/common/Button/Button";
import "./CTA.css";

const CTA = ({ onSignup }) => {
    return (
        <section className="cta">
            <div className="container">

                <h2
                    data-aos="zoom-in-up"
                    data-aos-duration="1000"
                >
                    Ready for your first step?
                </h2>

                <p
                    data-aos="fade-up"
                    data-aos-delay="200"
                    data-aos-duration="900"
                >
                    Create your profile and see your match score in under five minutes.
                </p>

                <div
                    className="cta-button"
                    data-aos="zoom-in"
                    data-aos-delay="400"
                    data-aos-duration="800"
                >
                    <Button variant="light" onClick={onSignup}>
                        Create free profile
                    </Button>
                </div>

            </div>
        </section>
    );
};

export default CTA;