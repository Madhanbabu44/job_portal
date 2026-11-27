import { Link } from "react-router-dom";
import Button from "../../../components/common/Button/Button";
import "./CompanyCard.css";
import { Star } from 'reicon-react';
export default function CompanyCard({ company, ctx }) {
  const following = ctx.followedIds.includes(company.id);
  const openings = ctx.jobs.filter((j) => j.company === company.name).length;

  return (
    <article className="c-company">
      <div className="c-company-top">
        <span className="c-job-logo" style={{ background: company.color }}>{company.name[0]}</span>
        <div>
          <h3><Link to={ctx.path(`companies/${company.id}`)}>{company.name}</Link></h3>
          <p className="muted">{company.industry} · {company.hq}</p>
        </div>
      </div>
      <p className="c-company-meta">
        <span>{<Star size={16} color="yellow" weight="Filled" />} {company.rating}</span>
        <span>{company.size}</span>
        <span>{openings} open {openings === 1 ? "job" : "jobs"}</span>
      </p>
      <div className="c-company-actions">
        <Button variant={following ? "secondary" : "primary"} onClick={() => ctx.toggleFollow(company)}>{following ? "Following" : "+ Follow"}</Button>
        <Link className="btn btn-ghost" to={ctx.path(`companies/${company.id}`)}>View</Link>
      </div>
    </article>
  );
}