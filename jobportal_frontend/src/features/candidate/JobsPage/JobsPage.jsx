import { useState } from "react";
import useCandidate from "../../../hooks/useCandidate";
import Button from "../../../components/common/Button/Button";
import JobSearchBar from "../JobSearchBar/JobSearchBar";
import JobFilters from "../JobFilters/JobFilters";
import JobListCard from "../JobListCard/JobListCard";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
import { matchScore } from "../../../utils/match";
import "./JobsPage.css";

const DEFAULT_FILTERS = { types: [], modes: [], skills: [], minLpa: 0 };
const SORTS = [
  { id: "match", label: "Best match" },
  { id: "newest", label: "Newest" },
  { id: "salary", label: "Highest salary" },
  { id: "company", label: "Company (A-Z)" },
];
export default function JobsPage() {
  const { ctx } = useCandidate();
  const skillCounts = {};
  ctx.jobs.forEach((job) =>
    job.skills.forEach((skill) => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    }),
  );
  const filterSkills = Object.keys(skillCounts)
    .sort((a, b) => skillCounts[b] - skillCounts[a])
    .slice(0, 14);
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState("match");
  const [showFilters, setShowFilters] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [hideApplied, setHideApplied] = useState(false);

  const locationOptions = [...new Set(ctx.jobs.map((j) => j.location))].sort();
  const q = query.trim().toLowerCase();
  const results = ctx.jobs
    .filter(
      (j) =>
        !q ||
        `${j.title} ${j.company} ${j.skills.join(" ")}`
          .toLowerCase()
          .includes(q),
    )
    .filter((j) => !locations.length || locations.includes(j.location))
    .filter((j) => !filters.types.length || filters.types.includes(j.type))
    .filter((j) => !filters.modes.length || filters.modes.includes(j.mode))
    .filter(
      (j) =>
        !filters.skills.length ||
        j.skills.some((s) => filters.skills.includes(s)),
    )
    .filter((j) => j.lpa >= filters.minLpa)
    .filter((j) => !onlySaved || ctx.savedIds.includes(j.id))
    .filter((j) => !hideApplied || !ctx.appliedIds.includes(j.id))
    .sort((a, b) =>
      sort === "match"
        ? matchScore(b.skills, ctx.skills).score -
        matchScore(a.skills, ctx.skills).score
        : sort === "newest"
          ? a.posted - b.posted
          : sort === "salary"
            ? b.lpa - a.lpa
            : a.company.localeCompare(b.company),
    );

  const activeFilterCount =
    filters.types.length +
    filters.modes.length +
    filters.skills.length +
    (filters.minLpa > 0 ? 1 : 0);

  const toggleQuick = (key, value) => {
    const list = filters[key];
    setFilters({
      ...filters,
      [key]: list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value],
    });
  };

  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    setQuery("");
    setLocations([]);
    setOnlySaved(false);
    setHideApplied(false);
  };

  const activeChips = [
    ...(q ? [{ id: "q", label: `Search: "${query}"`, clear: () => setQuery("") }] : []),
    ...locations.map((l) => ({
      id: `loc-${l}`,
      label: l,
      clear: () => setLocations(locations.filter((x) => x !== l)),
    })),
    ...filters.types.map((t) => ({
      id: `type-${t}`,
      label: t,
      clear: () => toggleQuick("types", t),
    })),
    ...filters.modes.map((m) => ({
      id: `mode-${m}`,
      label: m,
      clear: () => toggleQuick("modes", m),
    })),
    ...(filters.minLpa > 0
      ? [{
          id: "lpa",
          label: `₹${filters.minLpa}+ LPA`,
          clear: () => setFilters({ ...filters, minLpa: 0 }),
        }]
      : []),
    ...filters.skills.map((s) => ({
      id: `skill-${s}`,
      label: s,
      clear: () => toggleQuick("skills", s),
    })),
    ...(onlySaved ? [{ id: "saved", label: "Saved only", clear: () => setOnlySaved(false) }] : []),
    ...(hideApplied ? [{ id: "unapplied", label: "Not applied", clear: () => setHideApplied(false) }] : []),
  ];

  return (
    <>
      <div className="c-page-head">
        <h1>Find your first job</h1>
        <p className="muted">
          Explore fresher, trainee and internship roles posted by employers.
        </p>
      </div>
      <JobSearchBar
        query={query}
        onQuery={setQuery}
        locations={locations}
        onLocations={setLocations}
        locationOptions={locationOptions}
      />
      <div className="c-quick-filters" role="group" aria-label="Quick filters">
        <button
          type="button"
          className="c-pill"
          aria-pressed={filters.modes.includes("Remote")}
          onClick={() => toggleQuick("modes", "Remote")}
        >
          Remote only
        </button>
        <button
          type="button"
          className="c-pill"
          aria-pressed={filters.types.includes("Internship")}
          onClick={() => toggleQuick("types", "Internship")}
        >
          Internship
        </button>
        <button
          type="button"
          className="c-pill"
          aria-pressed={filters.minLpa >= 5}
          onClick={() =>
            setFilters({ ...filters, minLpa: filters.minLpa >= 5 ? 0 : 5 })
          }
        >
          ₹5+ LPA
        </button>
        <button
          type="button"
          className="c-pill"
          aria-pressed={hideApplied}
          onClick={() => setHideApplied(!hideApplied)}
        >
          Not applied yet
        </button>
        <button
          type="button"
          className="c-pill"
          aria-pressed={onlySaved}
          onClick={() => setOnlySaved(!onlySaved)}
        >
          Saved ({ctx.savedIds.length})
        </button>
      </div>
      {activeChips.length > 0 && (
        <div className="c-active-chips" aria-label="Active filters">
          {activeChips.map((chip) => (
            <span key={chip.id} className="c-tag">
              {chip.label}
              <button
                type="button"
                aria-label={`Remove ${chip.label}`}
                onClick={chip.clear}
              >
                ×
              </button>
            </span>
          ))}
          <button type="button" className="link-btn" onClick={reset}>
            Clear all
          </button>
        </div>
      )}
      <div className="c-jobs-layout">
        <div className={`c-filters-wrap ${showFilters ? "open" : ""}`}>
          <JobFilters
            filters={filters}
            onChange={setFilters}
            onReset={reset}
            skills={filterSkills}
          />
        </div>
        <section aria-live="polite">
          <div className="c-results-head">
            <strong>
              {results.length} {results.length === 1 ? "job" : "jobs"} found
            </strong>
            <div className="c-results-tools">
              <span className="c-filter-toggle">
                <Button
                  variant="ghost"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  {showFilters
                    ? "Hide filters"
                    : activeFilterCount > 0
                      ? `Filters (${activeFilterCount})`
                      : "Filters"}
                </Button>
              </span>
              <select
                className="c-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort jobs"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {results.length === 0 ? (
            <EmptyState
              title="No jobs match your filters"
              text="Try removing a filter or searching a different skill."
              actionLabel="Clear filters"
              onAction={reset}
            />
          ) : (
            <div className="c-list">
              {results.map((j) => (
                <JobListCard key={j.id} job={j} ctx={ctx} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
