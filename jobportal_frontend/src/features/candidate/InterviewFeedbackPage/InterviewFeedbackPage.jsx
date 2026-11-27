import { useState } from "react";
import useCandidate from "../../../hooks/useCandidate";
import Button from "../../../components/common/Button/Button";
import FeedbackForm from "../FeedbackForm/FeedbackForm";
import PostCard from "../PostCard/PostCard";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
import "./InterviewFeedbackPage.css";
import { StickyNoteOff } from 'lucide-react'
const FEED_TABS = [
  { id: "all", label: "All posts" },
  { id: "candidate", label: "From candidates" },
  { id: "company", label: "From companies" },
];

export default function InterviewFeedbackPage() {
  const { posts, addPost, toggleLike, addComment, ctx } = useCandidate();
  const [tab, setTab] = useState("all");
  const [writing, setWriting] = useState(false);
  const shown = posts.filter((p) => tab === "all" || p.author.kind === tab);

  return (
    <>
      <div className="c-page-head c-feed-head">
        <div>
          <h1>Interview feedback</h1>
          <p className="muted">Candidates and companies share real interview experiences. Like and comment to help others prepare.</p>
        </div>
        <Button onClick={() => setWriting(!writing)}>{writing ? "Close" : "Write feedback"}</Button>
      </div>

      {writing && <FeedbackForm companies={ctx.companies} onSubmit={async (post) => { await addPost(post); setWriting(false); }} onCancel={() => setWriting(false)} />}

      <div className="c-pills c-feed-tabs" role="group" aria-label="Filter posts">
        {FEED_TABS.map((t) => <button key={t.id} className="c-pill" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </div>

      {shown.length === 0
        ? <EmptyState icon={<StickyNoteOff />} title="No posts yet" text="Be the first to share an interview experience." actionLabel="Write feedback" onAction={() => setWriting(true)} />
        : <div className="c-feed">{shown.map((p) => <PostCard key={p.id} post={p} onLike={toggleLike} onComment={addComment} />)}</div>}
    </>
  );
}