import { useState } from "react";
import Button from "../../../components/common/Button/Button";
import Avatar from "../../../components/common/Avatar/Avatar";
import { timeAgo } from "../../../utils/time";
import "./CommentSection.css";

export default function CommentSection({ comments, onAdd }) {
    const [text, setText] = useState("");

    const submit = (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onAdd(text.trim());
        setText("");
    };

    return (
        <div className="c-comments">
            {comments.length === 0 && <p className="muted">No comments yet. Be the first to comment.</p>}
            <ul>
                {comments.map((c) => (
                    <li key={c.id}>
                        <Avatar name={c.author.name} photo={c.author.photo} size={30} />
                        <div className="c-comment-body">
                            <strong>{c.author.name}</strong> <span className="muted">· {timeAgo(c.at)}</span>
                            <p>{c.text}</p>
                        </div>
                    </li>
                ))}
            </ul>
            <form className="c-comment-form" onSubmit={submit}>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment" aria-label="Write a comment" />
                <Button type="submit">Post</Button>
            </form>
        </div>
    );
}