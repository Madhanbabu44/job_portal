import { useState } from "react";
import { MessageSquare, ThumbsUp } from "lucide-react";
import Chip from "../../../components/common/Chip/Chip";
import Avatar from "../../../components/common/Avatar/Avatar";
import CommentSection from "../CommentSection/CommentSection";
import { timeAgo } from "../../../utils/time";
import "./PostCard.css";

export default function PostCard({ post, onLike, onComment }) {
    const [showComments, setShowComments] = useState(false);
    const isCompany = post.author.kind === "company";

    return (
        <article className="c-post">
            <header className="c-post-head">
                <Avatar name={post.author.name} photo={post.author.photo} size={42} />
                <div>
                    <strong>{post.author.name}</strong>
                    {isCompany && <span className="c-badge-co">Company</span>}
                    <p className="muted">{timeAgo(post.at)}</p>
                </div>
            </header>
            <h3>{post.title}</h3>
            <div className="chips c-post-chips">
                {post.company && <Chip variant="accent">{post.company}</Chip>}
                {post.role && <Chip>{post.role}</Chip>}
                {post.outcome && <span className={`c-outcome c-outcome-${post.outcome.replace(" ", "")}`}>{post.outcome}</span>}
                {post.difficulty && <Chip>{post.difficulty} difficulty</Chip>}
            </div>
            <div className="c-post-body">{post.body.split("\n").map((line, i) => <p key={i}>{line}</p>)}</div>
            <footer className="c-post-foot">
                <button className="c-react" aria-label={`${post.likedByMe ? "Unlike" : "Like"} post (${post.likes} likes)`} aria-pressed={post.likedByMe} onClick={() => onLike(post.id)}><ThumbsUp size={16} aria-hidden="true" /> {post.likes}</button>
                <button className="c-react" aria-label={`${showComments ? "Hide" : "Show"} ${post.comments.length} comments`} aria-expanded={showComments} onClick={() => setShowComments(!showComments)}><MessageSquare size={16} aria-hidden="true" /> {post.comments.length}</button>
            </footer>
            {showComments && <CommentSection comments={post.comments} onAdd={(text) => onComment(post.id, text)} />}
        </article>
    );
}