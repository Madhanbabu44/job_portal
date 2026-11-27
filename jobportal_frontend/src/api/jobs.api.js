import { apiClient } from "./client";
import { CANDIDATE_JOBS } from "./data/candidateData";

const CUSTOM_JOBS_KEY = "freshhire_custom_jobs";

export const jobsApi = {
  getCustomJobs() {
    return apiClient.get(CUSTOM_JOBS_KEY, []);
  },

  getAllJobs(extraReleased = []) {
    const custom = this.getCustomJobs();
    return [...custom, ...CANDIDATE_JOBS, ...extraReleased];
  },

  createJob(jobData) {
    const custom = this.getCustomJobs();
    const newJob = {
      id: Date.now(),
      posted: 0,
      color: jobData.color || "#1d3fe0",
      skills: jobData.skills?.length ? jobData.skills : ["JavaScript"],
      responsibilities: jobData.responsibilities?.length
        ? jobData.responsibilities
        : ["Build and ship features with the engineering team", "Collaborate with product and QA"],
      perks: jobData.perks?.length ? jobData.perks : ["Mentorship", "Flexible hours"],
      ...jobData,
      isCustom: true,
    };
    const next = [newJob, ...custom];
    apiClient.set(CUSTOM_JOBS_KEY, next);
    return newJob;
  },

  updateJob(id, patch) {
    const custom = this.getCustomJobs();
    const next = custom.map((j) => (j.id === id ? { ...j, ...patch } : j));
    apiClient.set(CUSTOM_JOBS_KEY, next);
    return next.find((j) => j.id === id);
  },

  deleteJob(id) {
    const custom = this.getCustomJobs();
    const next = custom.filter((j) => j.id !== id);
    apiClient.set(CUSTOM_JOBS_KEY, next);
    return next;
  },
};
