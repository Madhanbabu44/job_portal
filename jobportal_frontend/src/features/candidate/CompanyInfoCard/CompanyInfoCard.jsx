import { Link } from "react-router-dom";
import { Check, UserPlus } from "lucide-react";
import Button from "../../../components/common/Button/Button";
import "./CompanyInfoCard.css";
import { Star } from 'reicon-react'
export default function CompanyInfoCard({ company, ctx }) {
    const following = ctx.followedIds.includes(company.id);

    return (
        <section className="c-card c-coinfo">
            <div className="c-coinfo-top">
                <span className="c-job-logo" style={{ background: company.color }}>{company.name[0]}</span>
                <div>
                    <h3>{company.name}</h3>
                    <p className="muted"><Star weight="Filled" color="yellow" /> {company.rating} · {company.industry}</p>
                </div>
            </div>
            <dl className="c-facts">
                <dt>Company size</dt><dd>{company.size}</dd>
                <dt>Headquarters</dt><dd>{company.hq}</dd>
            </dl>
            <p className="muted">{company.about}</p>
            <div className="c-coinfo-actions">
                <Button variant={following ? "secondary" : "primary"} onClick={() => ctx.toggleFollow(company)}>{following ? <><Check size={16} aria-hidden="true" /> Following</> : <><UserPlus size={16} aria-hidden="true" /> Follow</>}</Button>
                <Link className="btn btn-ghost" to={ctx.path(`companies/${company.id}`)}>Company page</Link>
            </div>
        </section>
    );
}