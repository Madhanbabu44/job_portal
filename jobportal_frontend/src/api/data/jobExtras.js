const BY_TYPE = {
  "Full-time": {
    experience: "Fresher (0 to 1 year)",
    deadline: "30 Nov 2026",
    eligibility: [
      "Graduated between 2023 and 2026",
      "No active backlogs",
      "Minimum 60% or 6.5 CGPA throughout",
    ],
    perks: ["Paid onboarding", "Annual performance bonus"],
  },
  Trainee: {
    experience: "Fresher (0 to 1 year)",
    deadline: "25 Nov 2026",
    eligibility: [
      "Graduated in 2024, 2025 or 2026",
      "Good problem solving skills",
      "Ready to join within 30 days",
    ],
    perks: [
      "Stipend during training",
      "Confirmation to full-time role on performance",
    ],
  },
  Internship: {
    experience: "Student or fresher",
    deadline: "20 Nov 2026",
    eligibility: [
      "Pursuing or recently completed a degree",
      "Available for 6 months",
      "Own laptop with internet",
    ],
    perks: [
      "Monthly stipend",
      "Certificate and recommendation letter",
      "Pre-placement offer on performance",
    ],
  },
};

const OVERRIDES = {
  4: { education: "Any degree with a UI portfolio" },
  12: { education: "Any degree with a design portfolio" },
  8: { education: "B.E, B.Tech, B.Sc, BCA or any degree with cloud basics" },
};

export const getJobExtras = (job) => ({
  education: "B.E, B.Tech, B.Sc, BCA, M.Sc or MCA",
  ...BY_TYPE[job.type],
  ...(OVERRIDES[job.id] || {}),
  experience: job.experience || BY_TYPE[job.type]?.experience || "Entry level",
  deadline: job.deadline
    ? new Date(job.deadline).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : BY_TYPE[job.type]?.deadline || "Not specified",
});
