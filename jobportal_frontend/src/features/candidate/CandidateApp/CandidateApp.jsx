import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Toast from "../../../components/common/Toast/Toast";
import Sidebar from "../Sidebar/Sidebar";
import TopBar from "../TopBar/TopBar";
import {
  EMPTY_PROFILE,
  INITIAL_PROFILE,
  INITIAL_APPLICATIONS,
  portalApi,
} from "../../../api";
import { UPCOMING_JOBS } from "../../../api";
import {
  INITIAL_NOTIFICATIONS,
} from "../../../api";
import { readStorage, writeStorage } from "../../../utils/storage";
import { getPortalPath } from "../../../routes/routePaths";
import "./CandidateApp.css";

const STATUS_ORDER = ["Applied", "Shortlisted", "Interview", "Offer"];

export default function CandidateApp({ user, onLogout }) {
  const isDemo = user.username === "admin";
  const storageKey = `freshhire_state_${user.username || "guest"}`;
  const saved = readStorage(storageKey, null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [profile, setProfile] = useState(
    () =>
      saved?.profile ??
      (isDemo
        ? INITIAL_PROFILE
        : { ...EMPTY_PROFILE, name: user.name, email: user.email || "" }),
  );
  const [savedIds, setSavedIds] = useState(
    () => saved?.savedIds ?? (isDemo ? [2, 5] : []),
  );
  const [applications, setApplications] = useState(
    () => saved?.applications ?? (isDemo ? INITIAL_APPLICATIONS : []),
  );
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [portalError, setPortalError] = useState("");
  const [portalLoading, setPortalLoading] = useState(true);
  const [followedIds, setFollowedIds] = useState([]);
  const [releasedIds, setReleasedIds] = useState(
    () => saved?.releasedIds ?? [],
  );
  const [notifications, setNotifications] = useState(
    () => saved?.notifications ?? (isDemo ? INITIAL_NOTIFICATIONS : []),
  );
  const [posts, setPosts] = useState([]);
  const [toast, setToast] = useState("");

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      portalApi.listJobs(),
      portalApi.listApplications(),
      portalApi.listCompanies(),
      portalApi.listFollowedCompanyIds(),
      portalApi.listCommunityPosts(),
      portalApi.getCandidateProfile(),
    ])
      .then(([publishedJobs, candidateApplications, portalCompanies, follows, feedPosts, savedProfile]) => {
        if (!active) return;
        const applicationJobs = candidateApplications
          .map((application) => application.job)
          .filter(Boolean);
        const jobsById = new Map(
          [...publishedJobs, ...applicationJobs].map((job) => [
            String(job.id),
            job,
          ]),
        );
        setJobs([...jobsById.values()]);
        setApplications(candidateApplications);
        setCompanies(portalCompanies);
        setFollowedIds(follows);
        setPosts(feedPosts);
        setProfile(savedProfile);
        setPortalError("");
      })
      .catch((error) => {
        if (active) setPortalError(error.message || "Unable to load jobs and applications.");
      })
      .finally(() => {
        if (active) setPortalLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const storedProfile = profile.photo?.length > 100_000
      ? { ...profile, photo: "" }
      : profile;
    writeStorage(storageKey, {
      profile: storedProfile,
      savedIds,
      applications,
      followedIds,
      releasedIds,
      notifications,
      posts,
    });
  }, [
    storageKey,
    profile,
    savedIds,
    applications,
    followedIds,
    releasedIds,
    notifications,
    posts,
  ]);

  useEffect(() => {
    window.scrollTo(0, 0);
    //setMenuOpen(false);
  }, [pathname]);

  const me = {
    name: profile.name || user.name,
    kind: "candidate",
    photo: profile.photo,
  };

  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2800);
  };

  const addNotification = (n) => {
    setNotifications((list) => [
      { id: Date.now() + Math.random(), at: Date.now(), read: false, ...n },
      ...list,
    ]);
    notify(`${n.text}`);
  };
  const markAllRead = () =>
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
  const markRead = (id) =>
    setNotifications((list) =>
      list.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );

  // Demo: a followed company posts a new job
  const simulateJobPost = () => {
    const followedNames = companies.filter((c) =>
      followedIds.includes(c.id),
    ).map((c) => c.name);
    const next = UPCOMING_JOBS.find(
      (j) => !releasedIds.includes(j.id) && followedNames.includes(j.company),
    );
    if (!next)
      return notify(
        "No simulated job alerts are available for the companies you follow.",
      );
    setReleasedIds([...releasedIds, next.id]);
    addNotification({
      kind: "job",
      text: `${next.company} posted a new job: ${next.title}`,
      to: getPortalPath(user, `jobs/${next.id}`),
    });
  };

  // Demo: status of your latest application changes
  const simulateStatusUpdate = () => {
    const idx = applications.findIndex(
      (a) => STATUS_ORDER.includes(a.status) && a.status !== "Offer",
    );
    if (idx === -1)
      return notify("Apply to a job first to see status updates.");
    const app = applications[idx];
    const to = STATUS_ORDER[STATUS_ORDER.indexOf(app.status) + 1];
    const job = jobs.find((j) => String(j.id) === String(app.jobId));
    if (!job) return notify("The job for this application is no longer available.");
    const updatedAt = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    setApplications(
      applications.map((a, i) =>
        i === idx
          ? {
              ...a,
              status: to,
              history: [
                ...(a.history || [{ status: a.status, at: a.on }]),
                { status: to, at: updatedAt },
              ],
            }
          : a,
      ),
    );
    addNotification({
      kind: "status",
      text: `${job.company} moved your application for ${job.title} to ${to}`,
      to: getPortalPath(user, "applications"),
    });
  };

  // ---------- jobs, follow, profile ----------
  const toggleSave = (id) => {
    const has = savedIds.includes(id);
    setSavedIds(has ? savedIds.filter((x) => x !== id) : [...savedIds, id]);
    notify(has ? "Removed from saved jobs" : "Job saved");
  };

  const toggleFollow = async (company) => {
    const has = followedIds.includes(company.id);
    try {
      await portalApi.followCompany(company.id, !has);
      setFollowedIds((current) =>
        has
          ? current.filter((id) => id !== company.id)
          : [...current, company.id],
      );
      notify(
        has
          ? `Unfollowed ${company.name}`
          : `Following ${company.name}. You will get alerts for new jobs`,
      );
    } catch (error) {
      setPortalError(error.message || "Unable to update company follow.");
    }
  };

  const submitApplication = async (job, note) => {
    const created = await portalApi.apply(job.id, note);
    const nextApplication = { ...created, job };
    setApplications((current) => [nextApplication, ...current]);
    notify(`Applied to ${job.title} at ${job.company}`);
    navigate(getPortalPath(user, "applications"));
  };
  const updateApplicationNote = (jobId, note) => {
    setApplications((list) =>
      list.map((a) => (a.jobId === jobId ? { ...a, note } : a)),
    );
    notify("Application note saved");
  };
  const withdraw = (job) => {
    setApplications(applications.filter((a) => a.jobId !== job.id));
    notify("Application withdrawn");
  };
  const saveProfile = async (next) => {
    const updated = await portalApi.updateCandidateProfile(next);
    setProfile({ ...updated, photo: next.photo || "" });
    notify("Profile updated");
  };

  // ---------- interview feedback ----------
  const addPost = async (post) => {
    const created = await portalApi.createInterviewFeedback(post);
    setPosts((current) => [created, ...current]);
    notify("Your feedback is posted");
  };
  const uploadResume = async (file) => {
    const { resume } = await portalApi.uploadResume(file);
    setProfile((current) => ({ ...current, resume: resume.fileName }));
  };
  const removeResume = async () => {
    await portalApi.removeResume();
    setProfile((current) => ({ ...current, resume: "" }));
  };
  const toggleLike = (id) =>
    setPosts(
      posts.map((p) =>
        p.id === id
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likes + (p.likedByMe ? -1 : 1),
            }
          : p,
      ),
    );
  const addComment = (id, text) =>
    setPosts(
      posts.map((p) =>
        p.id === id
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: Date.now(), author: me, text, at: Date.now() },
              ],
            }
          : p,
      ),
    );

  const basePath = getPortalPath(user);
  const path = (child = "") => getPortalPath(user, child);
  const openJob = (job) => navigate(path(`jobs/${job.id}`));
  const ctx = {
    jobs,
    skills: profile.skills,
    savedIds,
    appliedIds: applications.map((a) => a.jobId),
    followedIds,
    companies,
    basePath,
    path,
    open: openJob,
    apply: openJob, // Apply opens the job page, where the apply form lives
    save: toggleSave,
    toggleFollow,
  };

  return (
    <div className="c-shell">
      <Sidebar
        counts={{ saved: savedIds.length, applications: applications.length }}
        name={me.name}
        photo={profile.photo}
        basePath={basePath}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={onLogout}
      />
      {menuOpen && (
        <div className="c-scrim" onClick={() => setMenuOpen(false)} />
      )}
      <div className="c-content">
        <TopBar
          name={me.name}
          photo={profile.photo}
          onMenu={() => setMenuOpen(true)}
          bell={{
            items: notifications,
            onReadAll: markAllRead,
            onReadOne: markRead,
            onSimulateJob: simulateJobPost,
            onSimulateStatus: simulateStatusUpdate,
          }}
        />
        <main className="c-main">
          {portalLoading && <p role="status">Loading jobs and applications…</p>}
          {portalError && <p role="alert" className="field-error">{portalError}</p>}
          <Outlet
            context={{
              ctx,
              profile,
              applications,
              withdraw,
              updateApplicationNote,
              saveProfile,
              uploadResume,
              removeResume,
              submitApplication,
              portalError,
              portalLoading,
              posts,
              addPost,
              toggleLike,
              addComment,
            }}
          />
        </main>
      </div>
      <Toast message={toast} />
    </div>
  );
}
