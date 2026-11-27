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
      duration: 800,
      once: true,
      easing: "ease-out-cubic",
    });
  }, []);

  return (
    <section className="hero" id="top">
      <div className="container hero-grid">

        <div>
          <h1 data-aos="fade-up" data-aos-delay="0">
            Your first job should not ask for experience.
          </h1>

          <p
            className="lead"
            data-aos="fade-up"
            data-aos-delay="150"
          >
            FreshHire lists only fresher, trainee and internship roles,
            so every job you see is one you can actually get.
          </p>

          <form
            className="search"
            onSubmit={onSubmit}
            data-aos="fade-up"
            data-aos-delay="300"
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
            className="chips"
            data-aos="fade-up"
            data-aos-delay="450"
          >
            {POPULAR.map((s, index) => (
              <div key={s} data-aos="fade-up" data-aos-delay={index * 100}>
                <Chip onClick={() => handleChipClick(s)}>
                  {s}
                </Chip>
              </div>
            ))}
          </div>
        </div>

        <div
          data-aos="zoom-in"
          data-aos-delay="300"
          data-aos-duration="1000"
        >
          <OfferLetter />
        </div>

      </div>
    </section>
  );
}