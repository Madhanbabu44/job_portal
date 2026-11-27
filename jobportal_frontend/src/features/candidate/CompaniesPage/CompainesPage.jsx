import { useState } from "react";
import useCandidate from "../../../hooks/useCandidate";
import CompanyCard from "../CompanyCard/CompanyCard";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
import "./CompainesPage.css";
import { BuildingComplex } from 'lucide-react'

export default function CompaniesPage() {
    const { ctx } = useCandidate();
    const [query, setQuery] = useState("");
    const [tab, setTab] = useState("all");

    const q = query.trim().toLowerCase();
    const companies = ctx.companies;
    const list = companies
        .filter((c) => tab === "all" || ctx.followedIds.includes(c.id))
        .filter((c) => !q || `${c.name} ${c.industry} ${c.hq}`.toLowerCase().includes(q));

    return (
        <>
            <div className="c-page-head">
                <h1>Companies hiring freshers</h1>
                <p className="muted">Follow HR-created companies to keep up with their jobs and updates.</p>
            </div>
            <div className="c-companies-bar">
                <input className="c-companies-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search company, industry or city" aria-label="Search companies" />
                <div className="c-pills" role="group" aria-label="Show">
                    <button className="c-pill" aria-pressed={tab === "all"} onClick={() => setTab("all")}>All ({companies.length})</button>
                    <button className="c-pill" aria-pressed={tab === "following"} onClick={() => setTab("following")}>Following ({ctx.followedIds.length})</button>
                </div>
            </div>
            {list.length === 0
                ? <EmptyState icon={<BuildingComplex size={48} />} title="No companies found" text={tab === "following" ? "You are not following any company yet." : "Try a different search."} actionLabel="Show all companies" onAction={() => { setTab("all"); setQuery(""); }} />
                : <div className="c-companies-grid">{list.map((c) => <CompanyCard key={c.id} company={c} ctx={ctx} />)}</div>}
        </>
    );
}