import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Briefcase, Building2, Users, LogOut, Megaphone, Menu } from "lucide-react";
import Avatar from "../../../components/common/Avatar/Avatar";
import ThemeToggle from "../../../components/common/ThemeToggle/ThemeToggle";
import Toast from "../../../components/common/Toast/Toast";
import { portalApi } from "../../../api";
import { getPortalPath } from "../../../routes/routePaths";
import { useAuth } from "../../../hooks";
import "./HrLayout.css";

export default function HrLayout({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [portalError, setPortalError] = useState("");
  const [portalLoading, setPortalLoading] = useState(true);
  const [company, setCompany] = useState({
    id: user.companyId || "",
    name: user.companyName || "Company",
    logo: "",
    industry: "",
    hq: "",
    size: "",
    about: "",
    website: "",
    perks: [],
    hr: {},
  });
  const { login } = useAuth();

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      portalApi.listHrJobs(),
      portalApi.listHrApplicants(),
      portalApi.getHrCompany(),
      portalApi.listHrFollowers(),
      portalApi.listHrPosts(),
    ])
      .then(([companyJobs, companyApplicants, companyProfile, companyFollowers, companyPosts]) => {
        if (!active) return;
        setCompany(companyProfile);
        setJobs(companyJobs.map((job) => ({ ...job, company: companyProfile.name })));
        setApplicants(companyApplicants);
        setFollowers(companyFollowers);
        setPosts(companyPosts);
        setPortalError("");
      })
      .catch((error) => {
        if (active) setPortalError(error.message || "Unable to load HR jobs and applicants.");
      })
      .finally(() => {
        if (active) setPortalLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const createJob = async (data) => {
    try {
      const created = await portalApi.createJob({
        title: data.title,
        description: data.about,
        location: data.location,
        workMode: data.mode === "Onsite" ? "On-site" : data.mode,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        skills: data.skills,
        responsibilities: data.about ? [data.about] : [],
        perks: [],
        experienceLevel: "Entry level",
        jobType: data.type,
        employmentType: data.type,
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
        status: "Published",
      });
      const companyJob = {
        ...created,
        company: company.name,
      };
      setJobs((current) => [companyJob, ...current]);
      setPortalError("");
      notify(`Job posted: ${created.title}`);
      return companyJob;
    } catch (error) {
      setPortalError(error.message || "Unable to publish the job.");
      throw error;
    }
  };

  const deleteJob = async (id) => {
    try {
      await portalApi.deleteJob(id);
      setJobs((current) => current.filter((job) => String(job.id) !== String(id)));
      setPortalError("");
      notify("Job removed");
    } catch (error) {
      setPortalError(error.message || "Unable to remove the job.");
    }
  };

  const saveCompany = async (nextCompany) => {
    try {
      const saved = await portalApi.updateHrCompany(nextCompany);
      setCompany(saved);
      login({ ...user, companyName: saved.name, companySlug: saved.companySlug });
      notify(`Updated ${saved.name} profile`);
      return saved;
    } catch (error) {
      setPortalError(error.message || "Unable to update company profile.");
      throw error;
    }
  };

  const updateApplicantStatus = async (applicantId, status) => {
    try {
      const updated = await portalApi.updateApplicationStatus(applicantId, status);
      setApplicants((current) =>
        current.map((applicant) =>
          String(applicant.id) === String(applicantId)
            ? { ...applicant, ...updated }
            : applicant,
        ),
      );
      setPortalError("");
      notify(`Applicant moved to ${status}`);
    } catch (error) {
      setPortalError(error.message || "Unable to update applicant status.");
    }
  };

  const createHrPost = async (post) => {
    try {
      const created = await portalApi.createHrPost(post);
      setPosts((current) => [created, ...current]);
      setPortalError("");
      notify(post.status === "Draft" ? "Post saved as a draft" : "Company post published");
      return created;
    } catch (error) {
      setPortalError(error.message || "Unable to create the post.");
      throw error;
    }
  };

  const publishHrPost = async (postId) => {
    try {
      const published = await portalApi.publishHrPost(postId);
      setPosts((current) =>
        current.map((post) => String(post.id) === String(postId) ? published : post),
      );
      setPortalError("");
      notify("Company post published");
    } catch (error) {
      setPortalError(error.message || "Unable to publish the post.");
    }
  };

  const basePath = getPortalPath(user);
  const navItems = [
    { path: "", label: "Overview", icon: LayoutDashboard, end: true },
    { path: "jobs", label: "Jobs & Create", icon: Briefcase },
    { path: "company", label: "Company Profile", icon: Building2 },
    { path: "applicants", label: "Applicants", icon: Users },
    { path: "posts", label: "Company posts", icon: Megaphone },
  ];

  return (
    <div className="hr-shell">
      <aside className={`hr-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="hr-brand">
          <span className="logo">Fresh<span>Hire</span></span>
          <span className="hr-badge">HR Portal</span>
        </div>

        <nav className="hr-nav" aria-label="HR navigation">
          {navItems.map(({ path, label, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path ? `${basePath}/${path}` : basePath}
              end={end}
              className={({ isActive }) => `hr-nav-link ${isActive ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="hr-sidebar-foot">
          <div className="hr-user-card">
            <Avatar name={user.name} size={36} />
            <div>
              <strong>{user.name}</strong>
              <p className="muted">{company?.name || user.companyName || "Recruiter"}</p>
            </div>
          </div>
          <button type="button" className="hr-logout-btn" onClick={onLogout}>
            <LogOut size={16} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {menuOpen && <div className="hr-scrim" onClick={() => setMenuOpen(false)} />}

      <div className="hr-content">
        <header className="hr-topbar">
          <div className="hr-top-left">
            <button
              type="button"
              className="hr-menu-btn"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
            <span className="hr-top-title">{company?.name || "Recruiter"} Workspace</span>
          </div>
          <div className="hr-top-right">
            <ThemeToggle />
            <Avatar name={user.name} size={34} />
            <span className="hr-top-name">{user.name}</span>
          </div>
        </header>

        <main className="hr-main">
          {portalLoading && <p role="status">Loading jobs and applicants…</p>}
          {portalError && <p role="alert" className="field-error">{portalError}</p>}
          <Outlet
            context={{
              user,
              company,
              jobs,
              applicants,
              followers,
              posts,
              createJob,
              deleteJob,
              saveCompany,
              updateApplicantStatus,
              createHrPost,
              publishHrPost,
              notify,
              portalLoading,
              portalError,
            }}
          />
        </main>
      </div>
      <Toast message={toast} />
    </div>
  );
}
