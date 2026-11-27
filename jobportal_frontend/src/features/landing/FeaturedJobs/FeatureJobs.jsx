import Section from "../../../components/common/Section/Section";
import SectionHeading from "../../../components/common/SectionHeading/SectionHeading";
import JobCard from "../JobCard/JobCard";
import Button from "../../../components/common/Button/Button";
import { JOBS } from "../../../api";
import "./FeatureJobs.css";

const JOB_TYPES = ["All", "Full-time", "Trainee", "Internship"];

const CATEGORY_KEYWORDS = {
    "Frontend": ["react", "css", "html", "javascript", "frontend", "ui"],
    "Backend": ["node.js", "express", "java", "apis", "postgresql", "mongodb", "backend"],
    "Data and SQL": ["sql", "postgresql", "mongodb", "python"],
    "UI / UX Design": ["figma", "css", "ui"],
    "Cloud and DevOps": ["aws", "git", "cloud"],
    "Testing and QA": ["qa", "git", "testing"],
};

const FeaturedJobs = ({ filter, onFilterChange, onApplyClick }) => {
    const active = filter || { query: "", location: "", type: "All", category: "" };
    const q = active.query.trim().toLowerCase();
    const catKeys = active.category ? (CATEGORY_KEYWORDS[active.category] || []) : [];

    const filtered = JOBS.filter((j) => {
        const text = `${j.title} ${j.company} ${j.skills.join(" ")}`.toLowerCase();
        if (q && !text.includes(q)) return false;
        if (active.location && j.location !== active.location) return false;
        if (active.type && active.type !== "All" && j.type !== active.type) return false;
        if (catKeys.length && !catKeys.some((k) => text.includes(k))) return false;
        return true;
    });

    const hasFilters = Boolean(q || active.location || active.category || (active.type && active.type !== "All"));

    const reset = () =>
        onFilterChange?.({ query: "", location: "", type: "All", category: "" });

    return (
        <Section id="jobs" className="alt">

            <div
                data-aos="zoom-in"
                data-aos-duration="1000"
            >
                <SectionHeading
                    title="Fresh openings this week"
                    subtitle="Every role below accepts 0 to 1 year of experience."
                />
            </div>

            <div className="jobs-toolbar">
                <div className="jobs-type-pills" role="group" aria-label="Filter by job type">
                    {JOB_TYPES.map((t) => (
                        <button
                            key={t}
                            type="button"
                            className={`jobs-pill${active.type === t ? " active" : ""}`}
                            onClick={() => onFilterChange?.({ ...active, type: t })}
                        >
                            {t}
                        </button>
                    ))}
                </div>
                {hasFilters && (
                    <div className="jobs-active-meta">
                        <span className="muted">
                            Showing {filtered.length} of {JOBS.length} roles
                            {active.category ? ` · ${active.category}` : ""}
                            {active.location ? ` · ${active.location}` : ""}
                            {q ? ` · "${active.query}"` : ""}
                        </span>
                        <button type="button" className="jobs-clear-btn" onClick={reset}>
                            Clear filters
                        </button>
                    </div>
                )}
            </div>

            {filtered.length === 0 ? (
                <div className="jobs-empty">
                    <p>No featured openings match your current filter.</p>
                    <Button variant="secondary" onClick={reset}>
                        Reset filters
                    </Button>
                </div>
            ) : (
                <div className="grid jobs-grid">
                    {filtered.map((j, index) => (
                        <div
                            key={j.title}
                            data-aos={
                                index % 3 === 0
                                    ? "fade-right"
                                    : index % 3 === 1
                                        ? "zoom-in-up"
                                        : "fade-left"
                            }
                            data-aos-delay={index * 150}
                            data-aos-duration="1000"
                            data-aos-easing="ease-out-cubic"
                        >
                            <JobCard {...j} onApply={onApplyClick} />
                        </div>
                    ))}
                </div>
            )}

            <div
                className="jobs-more"
                data-aos="fade-up"
                data-aos-delay="300"
            >
                <Button variant="secondary" onClick={onApplyClick}>
                    View all fresher jobs
                </Button>
            </div>

        </Section>
    );
};

export default FeaturedJobs;