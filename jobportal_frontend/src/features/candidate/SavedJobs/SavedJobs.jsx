import { useNavigate } from "react-router-dom";
import { Bookmark } from "lucide-react";
import useCandidate from "../../../hooks/useCandidate";
import JobListCard from "../JobListCard/JobListCard";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
//import { CANDIDATE_JOBS } from "../../../api";
import "./SavedJobs.css";

export default function SavedJobs() {
    const { ctx } = useCandidate();
    const navigate = useNavigate();
    const onBrowse = () => navigate(ctx.path("jobs"));
    const saved = ctx.jobs.filter((j) => ctx.savedIds.includes(j.id));

    return (
        <>
            <div className="c-page-head">
                <h1>Saved jobs</h1>
                <p className="muted">{saved.length} {saved.length === 1 ? "job" : "jobs"} saved for later.</p>
            </div>
            {saved.length === 0
                ? <EmptyState icon={<Bookmark size={28} />} title="No saved jobs yet" text="Tap the bookmark on any job to keep it here." actionLabel="Browse jobs" onAction={onBrowse} />
                : <div className="c-saved-list">{saved.map((j) => <JobListCard key={j.id} job={j} ctx={ctx} />)}</div>}
        </>
    );
}