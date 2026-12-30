import { Link, useParams, useNavigate } from "react-router-dom";
import useCandidate from "../../../hooks/useCandidate";
import Button from "../../../components/common/Button/Button";
import JobListCard from "../JobListCard/JobListCard";
import HrContactCard from "../HrContactCard/HrContactCard";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
import { Check, UserPlus } from "lucide-react";
import "./CompanyDetailsPage.css";
import { Star } from "reicon-react"
import { BuildingComplex } from 'lucide-react'
export default function CompanyDetailPage() {
    const { companyId } = useParams();
    const navigate = useNavigate();
    const { ctx } = useCandidate();
    const company = ctx.companies.find((c) => String(c.id) === companyId);

    if (!company) {
        return <EmptyState icon={<BuildingComplex size={24} />} title="Company not found" text="This company may not be on FreshHire." actionLabel="Browse companies" onAction={() => navigate(ctx.path("companies"))} />;
    }

    const following = ctx.followedIds.includes(company.id);
    const openJobs = ctx.jobs.filter((j) => j.company === company.name);

    return (
        <>
            <nav className="c-crumbs" aria-label="Breadcrumb"><Link to={ctx.path("companies")}>← Back to companies</Link></nav>

            <section className="c-card c-co-head">
                <div className="c-co-title">
                    <span className="c-job-logo c-co-logo" style={{ background: company.color }}>{company.name[0]}</span>
                    <div>
                        <h1>{company.name}</h1>
                        <p className="muted">{company.industry} · {company.size} · {company.hq}</p>
                        <p><Star weight="Filled" color="yellow" size={16} /> {company.rating} rating</p>
                    </div>
                </div>
                <Button variant={following ? "secondary" : "primary"} onClick={() => ctx.toggleFollow(company)}>{following ? <><Check size={16} aria-hidden="true" /> Following</> : <><UserPlus size={16} aria-hidden="true" /> Follow for job alerts</>}</Button>
            </section>

            <div className="c-co-grid">
                <div className="c-co-main">
                    <section className="c-card">
                        <h3>About {company.name}</h3>
                        <p>{company.about}</p>
                        <h3 className="c-co-gap">Perks and benefits</h3>
                        <ul className="c-co-perks">{company.perks.map((p) => <li key={p}>{p}</li>)}</ul>
                    </section>
                    <section>
                        <h2 className="c-co-jobs-title">Open jobs ({openJobs.length})</h2>
                        {openJobs.length === 0
                            ? <p className="muted">No open jobs right now. Follow {company.name} to get an alert when a new job is posted.</p>
                            : <div className="c-list">{openJobs.map((j) => <JobListCard key={j.id} job={j} ctx={ctx} />)}</div>}
                    </section>
                </div>
                {company.hr?.name && <aside><HrContactCard hr={company.hr} /></aside>}
            </div>
        </>
    );
}