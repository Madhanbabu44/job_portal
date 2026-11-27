import { apiRequest } from "./http";

const getId = (value) =>
  value && typeof value === "object" ? value._id || value.id : value;

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export function mapPortalJob(job) {
  const company =
    job.companyId && typeof job.companyId === "object" ? job.companyId : {};
  const salaryMin = Number(job.salaryMin) || 0;
  const salaryMax = Number(job.salaryMax) || salaryMin;
  const postedDate = new Date(job.createdAt || Date.now());
  const posted = Math.max(
    0,
    Math.floor((Date.now() - postedDate.getTime()) / 86_400_000),
  );

  return {
    id: getId(job),
    title: job.title,
    company: company.companyName || job.company || "Company",
    companySlug: company.companySlug,
    color: "#1d3fe0",
    location: job.location,
    type: job.jobType || job.employmentType || "Full-time",
    mode: job.workMode === "On-site" ? "Onsite" : job.workMode || "Hybrid",
    lpa: salaryMax,
    salaryMin,
    salaryMax,
    payText: `₹${salaryMin} to ${salaryMax} LPA`,
    skills: Array.isArray(job.skills) ? job.skills : [],
    about: job.description || "",
    requirements: Array.isArray(job.responsibilities) ? job.responsibilities : [],
    perks: Array.isArray(job.perks) ? job.perks : [],
    experience: job.experienceLevel || "Entry level",
    deadline: job.deadline,
    openings: job.openings || 1,
    posted,
    status: job.status || "Published",
    applicantCount: job.applicantCount || 0,
    isCustom: true,
  };
}

export function mapPortalApplication(application) {
  const populatedJob =
    application.jobId && typeof application.jobId === "object"
      ? mapPortalJob({
          ...application.jobId,
          companyId: application.companyId,
        })
      : null;
  const history = (application.statusHistory || []).map((entry) => ({
    status: entry.status,
    at: formatDate(entry.changedAt),
  }));
  const on = formatDate(application.createdAt);

  return {
    id: getId(application),
    jobId: getId(application.jobId),
    job: populatedJob,
    status: application.status,
    on,
    appliedOn: on,
    note: application.note || "",
    history,
    candidateName: application.candidateName,
    candidateEmail: application.candidateEmail,
    skills: application.skills || [],
  };
}

export function mapPortalCompany(company) {
  const hr = {
    name: company.hrContactName || "",
    role: company.hrContactRole || "",
    email: company.hrContactEmail || "",
    phone: company.hrContactPhone || "",
  };
  return {
    id: getId(company),
    name: company.companyName || "",
    companySlug: company.companySlug,
    industry: company.industry || "",
    hq: company.headquarters || "",
    size: company.companySize || "",
    about: company.description || "",
    website: company.website || "",
    logo: company.logo || "",
    perks: company.perks || [],
    hr,
    color: "#1d3fe0",
    rating: "New",
    openings: company.availableJobs || 0,
  };
}

export function mapCandidateProfile(profile) {
  const data = profile.candidateProfile || {};
  const education = data.education?.[0] || {};
  return {
    name: profile.fullName || "",
    email: profile.email || "",
    headline: data.headline || "",
    phone: data.phone || "",
    location: data.location || "",
    about: data.about || "",
    degree: data.degree || education.degree || "",
    college: data.college || education.institution || "",
    year: data.year || education.endYear?.toString() || "",
    cgpa: data.cgpa || "",
    skills: data.skills || [],
    projects: (data.projects || []).map((project, index) => ({
      id: project._id || index + 1,
      title: project.name || "",
      link: project.url || "",
      description: project.description || "",
    })),
    github: data.github || "",
    linkedin: data.linkedin || "",
    portfolio: data.portfolio || "",
    photo: data.photo || "",
    resume: data.resumeFileName || "",
    resumeSummary: data.resumeSummary || "",
  };
}

export function mapCommunityPost(post) {
  const isHrPost = post.authorRole === "hr";
  return {
    id: getId(post),
    postType: post.postType,
    author: {
      name: post.authorName || post.authorId?.fullName || "Candidate",
      kind: isHrPost ? "company" : "candidate",
    },
    company: post.companyName || "",
    role: post.role || "",
    outcome: post.outcome || "",
    difficulty: post.difficulty || "",
    title: post.title,
    body: post.body,
    at: post.createdAt,
    likes: 0,
    likedByMe: false,
    comments: [],
    status: post.status,
  };
}

export const portalApi = {
  async listJobs() {
    const { jobs } = await apiRequest("/jobs?limit=50");
    return jobs.map(mapPortalJob);
  },

  async listHrJobs() {
    const { jobs } = await apiRequest("/hr/jobs");
    return jobs.map(mapPortalJob);
  },

  async listApplications() {
    const { applications } = await apiRequest("/applications");
    return applications.map(mapPortalApplication);
  },

  async listHrApplicants() {
    const { applications } = await apiRequest("/hr/applicants");
    return applications.map(mapPortalApplication);
  },

  async listCompanies() {
    const { companies } = await apiRequest("/companies");
    return companies.map(mapPortalCompany);
  },

  async listFollowedCompanyIds() {
    const { companyIds } = await apiRequest("/companies/following");
    return companyIds;
  },

  async followCompany(companyId, following) {
    await apiRequest(`/companies/${companyId}/follow`, {
      method: following ? "POST" : "DELETE",
    });
  },

  async getCandidateProfile() {
    const { profile } = await apiRequest("/candidates/me/profile");
    return mapCandidateProfile(profile);
  },

  async updateCandidateProfile(profile) {
    const education =
      profile.degree || profile.college || profile.year
        ? [{
            institution: profile.college || "",
            degree: profile.degree || "",
            endYear: Number(profile.year) || undefined,
          }]
        : [];
    const { profile: updated } = await apiRequest("/candidates/me/profile", {
      method: "PATCH",
      body: {
        fullName: profile.name,
        headline: profile.headline,
        phone: profile.phone,
        location: profile.location,
        about: profile.about,
        degree: profile.degree,
        college: profile.college,
        year: profile.year,
        cgpa: profile.cgpa,
        skills: profile.skills,
        education,
        projects: profile.projects.map((project) => ({
          name: project.title || "",
          description: project.description || "",
          url: project.link || "",
        })),
        github: profile.github || "",
        linkedin: profile.linkedin || "",
        portfolio: profile.portfolio || "",
        photo: profile.photo || "",
        resumeSummary: profile.resumeSummary || "",
      },
    });
    return mapCandidateProfile(updated);
  },

  async uploadResume(file) {
    return apiRequest("/candidates/me/resume", {
      method: "PUT",
      body: file,
      rawBody: true,
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        "X-Resume-Filename": encodeURIComponent(file.name),
      },
    });
  },

  async removeResume() {
    await apiRequest("/candidates/me/resume", { method: "DELETE" });
  },

  async listCommunityPosts() {
    const { posts } = await apiRequest("/community/posts");
    return posts.map(mapCommunityPost);
  },

  async createInterviewFeedback(feedback) {
    const { post } = await apiRequest("/community/posts", {
      method: "POST",
      body: feedback,
    });
    return mapCommunityPost(post);
  },

  async getHrCompany() {
    const { company } = await apiRequest("/hr/company");
    return mapPortalCompany(company);
  },

  async updateHrCompany(company) {
    const { company: updated } = await apiRequest("/hr/company", {
      method: "PATCH",
      body: {
        companyName: company.name,
        industry: company.industry,
        headquarters: company.hq,
        companySize: company.size,
        description: company.about,
        website: company.website || "",
        perks: company.perks || [],
        hrContactName: company.hr?.name || "",
        hrContactRole: company.hr?.role || "",
        hrContactEmail: company.hr?.email || "",
        hrContactPhone: company.hr?.phone || "",
      },
    });
    return mapPortalCompany(updated);
  },

  async listHrFollowers() {
    const { followers } = await apiRequest("/hr/followers");
    return followers.map((follower) => ({
      ...follower,
      candidate: mapCandidateProfile(follower.candidate),
    }));
  },

  async listHrPosts() {
    const { posts } = await apiRequest("/hr/posts");
    return posts.map(mapCommunityPost);
  },

  async createHrPost(post) {
    const { post: created } = await apiRequest("/hr/posts", {
      method: "POST",
      body: post,
    });
    return mapCommunityPost(created);
  },

  async publishHrPost(postId) {
    const { post } = await apiRequest(`/hr/posts/${postId}`, {
      method: "PATCH",
      body: { status: "Published" },
    });
    return mapCommunityPost(post);
  },

  async getApplicantProfile(applicationId) {
    const { profile } = await apiRequest(
      `/hr/applicants/${applicationId}/profile`,
    );
    return mapCandidateProfile(profile);
  },

  applicantResumeUrl(applicationId) {
    return `/api/hr/applicants/${applicationId}/resume`;
  },

  async createJob(job) {
    const { job: created } = await apiRequest("/jobs", {
      method: "POST",
      body: job,
    });
    return mapPortalJob(created);
  },

  async deleteJob(jobId) {
    await apiRequest(`/jobs/${jobId}`, { method: "DELETE" });
  },

  async apply(jobId, note) {
    const { application } = await apiRequest(`/jobs/${jobId}/apply`, {
      method: "POST",
      body: { note },
    });
    return mapPortalApplication(application);
  },

  async updateApplicationStatus(applicationId, status) {
    const { application } = await apiRequest(
      `/applications/${applicationId}/status`,
      { method: "PATCH", body: { status } },
    );
    return mapPortalApplication(application);
  },
};
