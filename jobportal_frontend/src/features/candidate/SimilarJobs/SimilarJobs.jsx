import { Link } from "react-router-dom";
import JobListCard from "../JobListCard/JobListCard";
//import { CANDIDATE_JOBS } from "../../../api";
import "./SimilarJobs.css";

export default function SimilarJobs({ job, ctx }) {
  const similar = ctx.jobs
    .filter((j) => j.id !== job.id)
    .map((j) => ({
      job: j,
      score: j.skills.filter((s) => job.skills.includes(s)).length * 2 + (j.type === job.type ? 1 : 0) + (j.mode === job.mode ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (similar.length === 0) return null;

  return (
    <section className="c-similar" aria-labelledby="similar-title">
      <div className="c-similar-head">
        <h2 id="similar-title">Similar jobs</h2>
        <Link className="btn btn-ghost" to={ctx.path("jobs")}>Browse all jobs</Link>
      </div>
      <div className="c-similar-list">
        {similar.map((x) => <JobListCard key={x.job.id} job={x.job} ctx={ctx} />)}
      </div>
    </section>
  );
}