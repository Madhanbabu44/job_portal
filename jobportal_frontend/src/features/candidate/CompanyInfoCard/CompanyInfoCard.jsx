import { Link } from "react-router-dom";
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
                <Button variant={following ? "secondary" : "primary"} onClick={() => ctx.toggleFollow(company)}>{following ? "Following ✓" : "+ Follow"}</Button>
                <Link className="btn btn-ghost" to={ctx.path(`companies/${company.id}`)}>Company page</Link>
            </div>
        </section>
    );
}