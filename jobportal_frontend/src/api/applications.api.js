import { apiClient } from "./client";
import { INITIAL_APPLICATIONS } from "./data/candidateData";

const HR_APPLICANTS_KEY = "freshhire_hr_applicants";

const SEED_APPLICANTS = [
  {
    id: 101,
    candidateName: "Madhanbabu",
    candidateEmail: "madhan@example.com",
    jobId: INITIAL_APPLICATIONS[0]?.jobId || 1,
    status: INITIAL_APPLICATIONS[0]?.status || "Shortlisted",
    appliedOn: INITIAL_APPLICATIONS[0]?.on || "12 Nov 2026",
    note: INITIAL_APPLICATIONS[0]?.note || "Strong React portfolio",
    skills: ["React", "JavaScript", "CSS", "Git"],
  },
  {
    id: 102,
    candidateName: "Priya Sharma",
    candidateEmail: "priya.s@example.com",
    jobId: 1,
    status: "Applied",
    appliedOn: "18 Nov 2026",
    note: "Built 3 full-stack MERN projects",
    skills: ["React", "Node.js", "CSS"],
  },
  {
    id: 103,
    candidateName: "Karthik Raja",
    candidateEmail: "karthik.r@example.com",
    jobId: 2,
    status: "Interview",
    appliedOn: "15 Nov 2026",
    note: "Final round scheduled",
    skills: ["Node.js", "MongoDB", "Express"],
  },
];

export const applicationsApi = {
  getApplicants() {
    return apiClient.get(HR_APPLICANTS_KEY, SEED_APPLICANTS);
  },

  updateApplicantStatus(applicantId, status) {
    const list = this.getApplicants();
    const next = list.map((a) => (a.id === applicantId ? { ...a, status } : a));
    apiClient.set(HR_APPLICANTS_KEY, next);
    return next;
  },
};
