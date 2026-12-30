import { useEffect, useState } from "react";
import { STATS } from "../../../api";
import "./Stats.css";

function CountUp({ value }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const target = parseFloat(value.replace(/,/g, ""));
    const duration = 1800;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setCount(target * ease);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  const formatted = count.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  });

  const displayValue = value.includes(".")
    ? formatted
    : Math.floor(count).toLocaleString("en-US");

  return (
    <strong>
      {displayValue}
      {value.replace(/[\d,.]/g, "")}
    </strong>
  );
}

export default function Stats() {
  return (
    <section className="stats">
      <div className="container stats-strip">
        {STATS.map((s, index) => (
          <div
            key={s.label}
            className="stat-item"
            data-aos="fade-up"
            data-aos-delay={index * 100}
          >
            <CountUp value={s.value} />
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
