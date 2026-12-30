import { useState, useEffect } from "react";
import Button from "../../../components/common/Button/Button";
import Chip from "../../../components/common/Chip/Chip";
import OfferLetter from "../OfferLetter/OfferLetter";
import "./Hero.css";
import AOS from "aos";
import "aos/dist/aos.css";

const POPULAR = ["React", "Node.js", "Java", "Python", "SQL", "Figma"];

export default function Hero({ onSearch }) {
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    onSearch?.({ query, location: place });
  };

  const handleChipClick = (skill) => {
    setQuery(skill);
    onSearch?.({ query: skill, location: place });
  };

  useEffect(() => {
    AOS.init({
      duration: 700,
      once: true,
      easing: "ease-out-cubic",
    });
  }, []);

  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="hero-eyebrow" data-aos="fade-up" data-aos-delay="0">
            0–1 Yrs Experience · Verified Fresher Roles
          </span>

          <h1 data-aos="fade-up" data-aos-delay="80">
            Your first job should not ask for <span>experience.</span>
          </h1>

          <p
            className="lead"
            data-aos="fade-up"
            data-aos-delay="160"
          >
            FreshHire curates entry-level, trainee, and internship roles where
            your projects and skills matter more than years on a resume.
          </p>

          <form
            className="search"
            onSubmit={onSubmit}
            data-aos="fade-up"
            data-aos-delay="240"
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Role or skill, e.g. React"
              aria-label="Role or skill"
            />

            <select
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              aria-label="Location"
            >
              <option value="">All locations</option>
              <option>Chennai</option>
              <option>Bengaluru</option>
              <option>Coimbatore</option>
              <option>Remote</option>
            </select>

            <Button type="submit">Search jobs</Button>
          </form>

          <div
            className="hero-trending"
            data-aos="fade-up"
            data-aos-delay="320"
          >
            <span className="hero-trending-label">Trending:</span>
            <div className="chips">
              {POPULAR.map((s) => (
                <Chip key={s} onClick={() => handleChipClick(s)}>
                  {s}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        <div
          className="hero-visual"
          data-aos="zoom-in"
          data-aos-delay="220"
          data-aos-duration="850"
        >
          <OfferLetter />
        </div>
      </div>
    </section>
  );
}
