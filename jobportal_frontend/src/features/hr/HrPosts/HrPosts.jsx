import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import Button from "../../../components/common/Button/Button";
import EmptyState from "../../../components/common/EmptyState/EmptyState";
import FormField from "../../../components/common/FormField/FormField";
import "../HrPages.css";

export default function HrPosts() {
  const { company, posts, createHrPost, publishHrPost } = useOutletContext();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e, status) => {
    e.preventDefault();
    if (title.trim().length < 5 || body.trim().length < 20) {
      setError("Enter a title of at least 5 characters and post text of at least 20 characters.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await createHrPost({ title: title.trim(), body: body.trim(), status });
      setTitle("");
      setBody("");
    } catch (submitError) {
      setError(submitError.message || "Unable to save this post.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="hr-page">
      <div className="hr-page-head">
        <div>
          <h1>Company posts</h1>
          <p className="muted">
            Share hiring news and interview updates with candidates following {company?.name || "your company"}.
          </p>
        </div>
      </div>

      <form className="hr-card hr-form hr-company-form" onSubmit={(e) => submit(e, "Published")}>
        <h3>Create a post</h3>
        <FormField id="hr-post-title" label="Title" value={title} onChange={setTitle} />
        <div className="hr-select-group">
          <label htmlFor="hr-post-body">Post</label>
          <textarea
            id="hr-post-body"
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write an update for candidates..."
          />
        </div>
        {error && <p role="alert" className="field-error">{error}</p>}
        <div className="hr-job-actions">
          <Button type="button" variant="secondary" disabled={submitting} onClick={(e) => submit(e, "Draft")}>
            Save draft
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Publish post"}
          </Button>
        </div>
      </form>

      <section className="hr-card">
        <h3>Your posts ({posts.length})</h3>
        {posts.length === 0 ? (
          <EmptyState title="No company posts yet" text="Published posts will appear in the Candidate Portal feed." />
        ) : (
          <div className="hr-list">
            {posts.map((post) => (
              <article className="hr-job-item" key={post.id}>
                <div className="hr-list-row">
                  <div>
                    <strong>{post.title}</strong>
                    <p className="muted">{post.status} · {new Date(post.at).toLocaleDateString()}</p>
                  </div>
                  {post.status === "Draft" && (
                    <Button variant="secondary" onClick={() => publishHrPost(post.id)}>Publish</Button>
                  )}
                </div>
                <p>{post.body}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
